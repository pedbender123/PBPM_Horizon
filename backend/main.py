from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session, select, SQLModel, create_engine
from typing import Annotated, List

from models import User, Project, Phase, Task, TaskStatus 
from auth import create_access_token, get_password_hash, verify_password, get_current_user_id

sqlite_file_name = "database.db"
sqlite_url = f"sqlite:///{sqlite_file_name}"
engine = create_engine(sqlite_url, connect_args={"check_same_thread": False})

def get_session():
    with Session(engine) as session:
        yield session

SessionDep = Annotated[Session, Depends(get_session)]

@asynccontextmanager
async def lifespan(app: FastAPI):
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        if not session.exec(select(User).where(User.email == "admin@teste.com")).first():
            hashed_pw = get_password_hash("123456")
            session.add(User(email="admin@teste.com", password_hash=hashed_pw))
            session.commit()
    yield

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- AUTH ---
@app.post("/token")
def login(form_data: Annotated[OAuth2PasswordRequestForm, Depends()], session: SessionDep):
    user = session.exec(select(User).where(User.email == form_data.username)).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Login incorreto")
    return {"access_token": create_access_token(data={"sub": str(user.id)}), "token_type": "bearer"}

# --- PROJETOS ---
@app.get("/projects/", response_model=List[Project])
def list_projects(user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    return session.exec(select(Project).where(Project.user_id == user_id)).all()

@app.post("/projects/", response_model=Project)
def create_project(project: Project, user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    project.user_id = user_id
    session.add(project)
    session.commit()
    session.refresh(project)
    return project

@app.get("/projects/{project_id}", response_model=dict)
def get_project_details(project_id: int, user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    project = session.get(Project, project_id)
    if not project or project.user_id != user_id:
        raise HTTPException(status_code=404, detail="Projeto não encontrado")
    phases = session.exec(select(Phase).where(Phase.project_id == project_id)).all()
    return {"project": project, "phases": phases}

@app.put("/projects/{project_id}", response_model=Project)
def update_project(project_id: int, data: Project, user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    project = session.get(Project, project_id)
    if not project or project.user_id != user_id:
        raise HTTPException(status_code=404)
    project.title = data.title
    project.description = data.description
    session.add(project)
    session.commit()
    session.refresh(project)
    return project

@app.delete("/projects/{project_id}")
def delete_project(project_id: int, user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    project = session.get(Project, project_id)
    if not project or project.user_id != user_id:
        raise HTTPException(status_code=404)
    session.delete(project)
    session.commit()
    return {"ok": True}

# --- FASES ---
@app.post("/projects/{project_id}/phases", response_model=Phase)
def create_phase(project_id: int, phase: Phase, user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    phase.project_id = project_id
    session.add(phase)
    session.commit()
    session.refresh(phase)
    return phase

@app.get("/phases/{phase_id}", response_model=dict)
def get_phase_details(phase_id: int, user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    phase = session.get(Phase, phase_id)
    if not phase:
        raise HTTPException(status_code=404, detail="Fase não encontrada")
    tasks = session.exec(select(Task).where(Task.phase_id == phase_id)).all()
    return {"phase": phase, "tasks": tasks}

@app.put("/phases/{phase_id}", response_model=Phase)
def update_phase(phase_id: int, data: Phase, user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    phase = session.get(Phase, phase_id)
    if not phase:
        raise HTTPException(status_code=404)
    phase.title = data.title
    phase.description = data.description
    session.add(phase)
    session.commit()
    session.refresh(phase)
    return phase

@app.delete("/phases/{phase_id}")
def delete_phase(phase_id: int, user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    phase = session.get(Phase, phase_id)
    if not phase:
        raise HTTPException(status_code=404)
    session.delete(phase)
    session.commit()
    return {"ok": True}

# --- TAREFAS ---
@app.post("/tasks/", response_model=Task)
def create_task(task: Task, user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    session.add(task)
    session.commit()
    session.refresh(task)
    return task

@app.get("/tasks/{task_id}", response_model=Task)
def get_task(task_id: int, user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404)
    return task

@app.put("/tasks/{task_id}", response_model=Task)
def update_task(task_id: int, data: Task, user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404)
    task.title = data.title
    task.description = data.description
    session.add(task)
    session.commit()
    session.refresh(task)
    return task

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404)
    session.delete(task)
    session.commit()
    return {"ok": True}

@app.patch("/tasks/{task_id}/status", response_model=Task)
def update_task_status(task_id: int, status: TaskStatus, user_id: int = Depends(get_current_user_id), session: SessionDep = None):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404)
    task.status = status
    session.add(task)
    session.commit()
    session.refresh(task)
    return task