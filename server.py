#!/usr/bin/env python3
import http.server
import socketserver
import sqlite3
import json
import urllib.parse
import os
import datetime

PORT = 8080
DB_PATH = 'resume_system.db'

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    
    c.execute('''CREATE TABLE IF NOT EXISTS resumes
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  name TEXT,
                  data TEXT,
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS resume_versions
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  resume_id INTEGER,
                  data TEXT,
                  version_number INTEGER,
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  FOREIGN KEY(resume_id) REFERENCES resumes(id))''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS jobs
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  title TEXT,
                  company TEXT,
                  jd TEXT,
                  url TEXT,
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS applications
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  job_id INTEGER,
                  resume_id INTEGER,
                  resume_version_id INTEGER,
                  status TEXT,
                  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  notes TEXT,
                  FOREIGN KEY(job_id) REFERENCES jobs(id),
                  FOREIGN KEY(resume_id) REFERENCES resumes(id),
                  FOREIGN KEY(resume_version_id) REFERENCES resume_versions(id))''')
    
    conn.commit()
    conn.close()

class ResumeHandler(http.server.SimpleHTTPRequestHandler):
    def send_json_response(self, data, status=200):
        self.send_response(status)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
        self.wfile.write(json.dumps(data, ensure_ascii=False).encode('utf-8'))
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def do_GET(self):
        parsed_path = urllib.parse.urlparse(self.path)
        
        if parsed_path.path == '/' or parsed_path.path == '':
            self.path = '/index.html'
            return http.server.SimpleHTTPRequestHandler.do_GET(self)
        
        if parsed_path.path.startswith('/api/'):
            conn = sqlite3.connect(DB_PATH)
            c = conn.cursor()
            
            if parsed_path.path == '/api/resumes':
                c.execute('SELECT id, name, created_at, updated_at FROM resumes ORDER BY updated_at DESC')
                resumes = [{'id': r[0], 'name': r[1], 'created_at': r[2], 'updated_at': r[3]} for r in c.fetchall()]
                conn.close()
                self.send_json_response(resumes)
            
            elif parsed_path.path.startswith('/api/resumes/'):
                resume_id = parsed_path.path.split('/')[-1]
                if resume_id.isdigit():
                    c.execute('SELECT data FROM resumes WHERE id = ?', (resume_id,))
                    row = c.fetchone()
                    if row:
                        self.send_json_response({'id': int(resume_id), 'data': json.loads(row[0])})
                    else:
                        self.send_json_response({'error': 'Resume not found'}, 404)
                conn.close()
            
            elif parsed_path.path.startswith('/api/versions/'):
                resume_id = parsed_path.path.split('/')[-1]
                if resume_id.isdigit():
                    c.execute('SELECT id, version_number, created_at FROM resume_versions WHERE resume_id = ? ORDER BY version_number DESC', (resume_id,))
                    versions = [{'id': v[0], 'version_number': v[1], 'created_at': v[2]} for v in c.fetchall()]
                    conn.close()
                    self.send_json_response(versions)
            
            elif parsed_path.path.startswith('/api/version/'):
                version_id = parsed_path.path.split('/')[-1]
                if version_id.isdigit():
                    c.execute('SELECT data FROM resume_versions WHERE id = ?', (version_id,))
                    row = c.fetchone()
                    if row:
                        self.send_json_response({'data': json.loads(row[0])})
                    else:
                        self.send_json_response({'error': 'Version not found'}, 404)
                conn.close()
            
            elif parsed_path.path == '/api/jobs':
                c.execute('SELECT id, title, company, jd, url, created_at FROM jobs ORDER BY created_at DESC')
                jobs = [{'id': j[0], 'title': j[1], 'company': j[2], 'jd': j[3], 'url': j[4], 'created_at': j[5]} for j in c.fetchall()]
                conn.close()
                self.send_json_response(jobs)
            
            elif parsed_path.path == '/api/applications':
                c.execute('''SELECT a.id, j.title, j.company, r.name, rv.version_number, a.status, a.applied_at, a.notes
                             FROM applications a
                             JOIN jobs j ON a.job_id = j.id
                             JOIN resumes r ON a.resume_id = r.id
                             JOIN resume_versions rv ON a.resume_version_id = rv.id
                             ORDER BY a.applied_at DESC''')
                apps = [{'id': a[0], 'job_title': a[1], 'company': a[2], 'resume_name': a[3], 
                         'version': a[4], 'status': a[5], 'applied_at': a[6], 'notes': a[7]} for a in c.fetchall()]
                conn.close()
                self.send_json_response(apps)
            
            else:
                conn.close()
                self.send_json_response({'error': 'Not found'}, 404)
        else:
            return http.server.SimpleHTTPRequestHandler.do_GET(self)
    
    def do_POST(self):
        parsed_path = urllib.parse.urlparse(self.path)
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        
        if parsed_path.path.startswith('/api/'):
            conn = sqlite3.connect(DB_PATH)
            c = conn.cursor()
            
            if parsed_path.path == '/api/resumes':
                data = json.loads(post_data)
                name = data.get('name', '未命名简历')
                resume_data = json.dumps(data.get('data', {}), ensure_ascii=False)
                c.execute('INSERT INTO resumes (name, data) VALUES (?, ?)', (name, resume_data))
                resume_id = c.lastrowid
                c.execute('INSERT INTO resume_versions (resume_id, data, version_number) VALUES (?, ?, 1)', 
                         (resume_id, resume_data))
                conn.commit()
                conn.close()
                self.send_json_response({'id': resume_id, 'version': 1})
            
            elif parsed_path.path == '/api/resumes/save':
                data = json.loads(post_data)
                resume_id = data.get('id')
                resume_data = json.dumps(data.get('data', {}), ensure_ascii=False)
                name = data.get('name', '未命名简历')
                
                c.execute('SELECT COUNT(*) FROM resume_versions WHERE resume_id = ?', (resume_id,))
                version_count = c.fetchone()[0]
                if version_count >= 20:
                    delete_count = version_count - 19
                    c.execute('DELETE FROM resume_versions WHERE resume_id = ? ORDER BY created_at ASC LIMIT ?', 
                             (resume_id, delete_count))
                
                c.execute('SELECT MAX(version_number) FROM resume_versions WHERE resume_id = ?', (resume_id,))
                max_version = c.fetchone()[0] or 0
                new_version = max_version + 1
                
                c.execute('UPDATE resumes SET name=?, data=?, updated_at=CURRENT_TIMESTAMP WHERE id=?', 
                         (name, resume_data, resume_id))
                c.execute('INSERT INTO resume_versions (resume_id, data, version_number) VALUES (?, ?, ?)', 
                         (resume_id, resume_data, new_version))
                conn.commit()
                conn.close()
                self.send_json_response({'success': True, 'version': new_version})
            
            elif parsed_path.path == '/api/items/sort':
                data = json.loads(post_data)
                resume_id = data.get('resume_id')
                list_type = data.get('list_type')
                sort_order = data.get('sort_order', [])
                
                c.execute('SELECT data FROM resumes WHERE id = ?', (resume_id,))
                row = c.fetchone()
                if not row:
                    conn.close()
                    self.send_json_response({'error': 'Resume not found'}, 404)
                    return
                
                resume_data = json.loads(row[0])
                items = resume_data.get(list_type, [])
                
                item_map = {item.get('id'): item for item in items}
                sorted_items = []
                for sort_item in sort_order:
                    item_id = sort_item.get('id')
                    if item_id in item_map:
                        sorted_items.append(item_map[item_id])
                
                resume_data[list_type] = sorted_items
                resume_data_json = json.dumps(resume_data, ensure_ascii=False)
                
                c.execute('UPDATE resumes SET data=?, updated_at=CURRENT_TIMESTAMP WHERE id=?', 
                         (resume_data_json, resume_id))
                conn.commit()
                conn.close()
                self.send_json_response({'success': True})
            
            elif parsed_path.path == '/api/jobs':
                data = json.loads(post_data)
                c.execute('INSERT INTO jobs (title, company, jd, url) VALUES (?, ?, ?, ?)',
                         (data.get('title'), data.get('company'), data.get('jd'), data.get('url')))
                job_id = c.lastrowid
                conn.commit()
                conn.close()
                self.send_json_response({'id': job_id})
            
            elif parsed_path.path == '/api/applications':
                data = json.loads(post_data)
                c.execute('INSERT INTO applications (job_id, resume_id, resume_version_id, status, notes) VALUES (?, ?, ?, ?, ?)',
                         (data.get('job_id'), data.get('resume_id'), data.get('version_id'), 
                          data.get('status', '已投递'), data.get('notes')))
                app_id = c.lastrowid
                conn.commit()
                conn.close()
                self.send_json_response({'id': app_id})
            
            else:
                conn.close()
                self.send_json_response({'error': 'Not found'}, 404)
    
    def do_DELETE(self):
        parsed_path = urllib.parse.urlparse(self.path)
        
        if parsed_path.path.startswith('/api/jobs/'):
            job_id = parsed_path.path.split('/')[-1]
            if job_id.isdigit():
                conn = sqlite3.connect(DB_PATH)
                c = conn.cursor()
                c.execute('DELETE FROM jobs WHERE id = ?', (job_id,))
                conn.commit()
                conn.close()
                self.send_json_response({'success': True})

if __name__ == '__main__':
    init_db()
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    with socketserver.TCPServer(("", PORT), ResumeHandler) as httpd:
        print(f"服务器已启动: http://localhost:{PORT}")
        httpd.serve_forever()
