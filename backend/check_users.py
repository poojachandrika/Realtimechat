import asyncio
from app.core.database import AsyncSessionLocal
from app.models.user import User
from sqlalchemy import select

async def check_users():
    try:
        async with AsyncSessionLocal() as db:
            result = await db.execute(select(User))
            users = result.scalars().all()
            print(f"DEBUG: Found {len(users)} users")
            for u in users:
                print(f"ID: {u.id}, Email: {u.email}, Username: {u.username}")
    except Exception as e:
        print(f"DEBUG: Error checking users: {e}")

if __name__ == "__main__":
    asyncio.run(check_users())
