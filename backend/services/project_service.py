from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.models.sql_models import Project
from backend.models.schemas import ProjectCreate, ProjectUpdate

def get_next_root_path(db: Session) -> str:
    """Generate the next root path (A, B, C...)"""
    # Find all root projects (no parent) and get their paths
    roots = db.query(Project).filter(Project.parent_id == None).all()
    if not roots:
        return "A"
    
    # Simple logic: assume paths are single chars A-Z. 
    # For robust logic, parse max char. 
    # Let's verify existing paths to be safe.
    existing_paths = [p.branch_path for p in roots if len(p.branch_path) == 1]
    if not existing_paths:
        return "A"
    
    existing_paths.sort()
    last_char = existing_paths[-1]
    next_char = chr(ord(last_char) + 1)
    return next_char

def get_next_branch_path(db: Session, parent_id: int) -> str:
    """Generate the next branch path (A-A, A-B...)"""
    parent = db.query(Project).filter(Project.id == parent_id).first()
    if not parent:
        raise ValueError("Parent project not found")
    
    # Get direct children
    children = db.query(Project).filter(Project.parent_id == parent_id).all()
    count = len(children)
    suffix = chr(65 + count) # A, B, C...
    return f"{parent.branch_path}-{suffix}"

def create_project(db: Session, project: ProjectCreate) -> Project:
    if project.parent_id:
        branch_path = get_next_branch_path(db, project.parent_id)
    else:
        branch_path = get_next_root_path(db)
    
    db_project = Project(
        name=project.name,
        description=project.description,
        branch_path=branch_path,
        parent_id=project.parent_id,
        data=project.data.dict()
    )
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project

def get_projects(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Project).offset(skip).limit(limit).all()

def get_project(db: Session, project_id: int):
    return db.query(Project).filter(Project.id == project_id).first()

def update_project(db: Session, project_id: int, project: ProjectUpdate):
    db_project = get_project(db, project_id)
    if not db_project:
        return None
    
    update_data = project.dict(exclude_unset=True)
    if 'data' in update_data:
        update_data['data'] = update_data['data'].dict() # Convert Pydantic model to dict
        
    for key, value in update_data.items():
        setattr(db_project, key, value)
    
    db.commit()
    db.refresh(db_project)
    return db_project

def delete_project(db: Session, project_id: int):
    db_project = get_project(db, project_id)
    if not db_project:
        return False
    
    # Note: Cascade delete is handled by database or needs explicit recursive delete for robust tree cleanup
    # For now, standard delete
    db.delete(db_project)
    db.commit()
    return True
