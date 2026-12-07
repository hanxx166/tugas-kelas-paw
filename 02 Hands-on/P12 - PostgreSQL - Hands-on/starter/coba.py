from sqlalchemy import select

from app.database import Session, engine
from app.models import Matkul

with Session(engine) as session:
    statement = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)

    for matkul in session.scalars(statement):
        print(matkul.nama)
