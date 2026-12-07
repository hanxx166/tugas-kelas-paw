# TODO: class Matkul(Base) untuk tabel matkul: id, kode, nama, sks
from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import mapped_column

from app.database import Base


class Matkul(Base):
    __tablename__ = "matkul"

    id = mapped_column(Integer, primary_key=True)
    kode = mapped_column(String(12), unique=True, nullable=False)
    nama = mapped_column(Text, nullable=False)
    deskripsi = mapped_column(Text, nullable=True)
    sks = mapped_column(Integer, nullable=False)
