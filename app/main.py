import os

import psycopg
from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field

DB_URL = os.getenv("DATABASE_URL")
memory: list[str] = []
app = FastAPI()

PAGE = """<h1>Task Board</h1>
<input aria-label="New task" id="t"><button onclick="add()">Add</button>
<ul id="list"></ul>
<script>
async function load() {
  const tasks = await (await fetch('/api/tasks')).json();
  list.replaceChildren(...tasks.map(x =>
    Object.assign(document.createElement('li'), {textContent: x.title})));
}
async function add() {
  await fetch('/api/tasks', {method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({title: t.value})});
  t.value = '';
  load();
}
load();
</script>"""


class Task(BaseModel):
    title: str = Field(min_length=1, max_length=100)


def query(sql, params=()):
    with psycopg.connect(DB_URL) as conn:
        conn.execute("CREATE TABLE IF NOT EXISTS tasks (id serial PRIMARY KEY, title text NOT NULL)")
        cur = conn.execute(sql, params)
        return cur.fetchall() if cur.description else []


@app.get("/health")
def health():
    if DB_URL:
        query("SELECT 1")
    return {"status": "ok", "storage": "postgres" if DB_URL else "memory"}


@app.get("/api/tasks")
def list_tasks():
    if DB_URL:
        return [{"title": row[0]} for row in query("SELECT title FROM tasks ORDER BY id")]
    return [{"title": title} for title in memory]


@app.post("/api/tasks", status_code=201)
def add_task(task: Task):
    if DB_URL:
        query("INSERT INTO tasks (title) VALUES (%s)", (task.title,))
    else:
        memory.append(task.title)
    return task


@app.get("/", response_class=HTMLResponse)
def page():
    return PAGE