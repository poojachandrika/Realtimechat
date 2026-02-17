import asyncio
from app.core.database import AsyncSessionLocal
from app.models.user import User
from sqlalchemy import select

async def check_users():
    try:
        async with AsyncSessionLocal() as db:
            result = await db.execute(select(User))
            users = result.scalars().all()
            with open("users_output.txt", "w") as f:
                f.write(f"Found {len(users)} users\n")
                for u in users:
                    f.write(f"ID: {u.id}, Email: {u.email}, Username: {u.username}\n")
    except Exception as e:
        with open("users_output.txt", "w") as f:
            f.write(f"Error checking users: {e}\n")

if __name__ == "__main__":
    asyncio.run(check_users())
