from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulInput(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)


class MatkulOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    kode: str
    nama: str
    sks: int


# TODO: GET /matkul dan POST /matkul memakai basis data (409 bila kode sudah ada)
@app.get("/matkul", response_model=list[MatkulOutput])
def get_matkul(
    sks: int | None = None,
    batas: int = 12,
    db: Session = Depends(get_db),
):
    statement = select(Matkul)

    if sks is not None:
        statement = statement.where(Matkul.sks == sks)

    statement = statement.order_by(Matkul.nama).limit(batas)
    return db.scalars(statement).all()


@app.post("/matkul", response_model=MatkulOutput, status_code=201)
def tambah_matkul(data: MatkulInput, db: Session = Depends(get_db)):
    sudah_ada = db.scalar(select(Matkul).where(Matkul.kode == data.kode))
    if sudah_ada:
        raise HTTPException(
            status_code=409,
            detail="Kode mata kuliah sudah ada",
        )

    matkul = Matkul(
        kode=data.kode,
        nama=data.nama,
        sks=data.sks,
    )
    db.add(matkul)
    db.commit()
    db.refresh(matkul)
    return matkul
