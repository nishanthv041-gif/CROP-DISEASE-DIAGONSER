from sqlalchemy.orm import Session
from app.database.session import SessionLocal, engine
from app.database.base import Base
from app.models.user import User
from app.models.crop import Crop
from app.models.disease import Disease
from app.ml.plant_classes import PLANT_VILLAGE_CLASSES

def seed_database(db: Session = None):
    """Seed initial crops, diseases, and demo users into the database safely."""
    Base.metadata.create_all(bind=engine)
    
    close_db = False
    if db is None:
        db = SessionLocal()
        close_db = True

    try:
        # 1. Seed Demo & Admin Users safely
        admin_user = db.query(User).filter(
            (User.email == "admin@cropai.org") | (User.phone == "+919876543210")
        ).first()
        if not admin_user:
            admin_user = User(
                name="Agri Admin",
                email="admin@cropai.org",
                phone="+919876543210",
                auth_provider="phone",
                role="admin",
                preferred_language="en",
                profile_image="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
            )
            db.add(admin_user)
            db.commit()

        demo_user = db.query(User).filter(
            (User.phone == "+919876500001") | (User.email == "ramesh.farmer@example.com")
        ).first()
        if not demo_user:
            demo_user = User(
                name="Ramesh Farmer",
                email="ramesh.farmer@example.com",
                phone="+919876500001",
                auth_provider="phone",
                role="user",
                preferred_language="en",
                profile_image="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
            )
            db.add(demo_user)
            db.commit()

        # 2. Seed Crops
        crop_images = {
            "Tomato": "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400",
            "Potato": "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400",
            "Corn (Maize)": "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=400",
            "Apple": "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400",
            "Grape": "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=400",
            "Pepper (Capsicum)": "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400",
            "Strawberry": "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400",
            "Cotton": "https://images.unsplash.com/photo-1605000797499-95a51c5269ae?w=400",
            "Rice (Paddy)": "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400"
        }

        unique_crops = {}
        for item in PLANT_VILLAGE_CLASSES:
            crop_name = item["crop"]
            if crop_name not in unique_crops:
                unique_crops[crop_name] = item

        for crop_name, sample in unique_crops.items():
            crop_obj = db.query(Crop).filter(Crop.crop_name == crop_name).first()
            if not crop_obj:
                crop_obj = Crop(
                    crop_name=crop_name,
                    scientific_name=f"Cultivar {crop_name}",
                    description=f"Widely cultivated agricultural crop with multiple identified pathological conditions.",
                    image_url=crop_images.get(crop_name, "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400"),
                    category="Commercial Crop"
                )
                db.add(crop_obj)
                db.commit()
                db.refresh(crop_obj)

            # 3. Seed Diseases for this crop
            crop_diseases = [d for d in PLANT_VILLAGE_CLASSES if d["crop"] == crop_name]
            for dis in crop_diseases:
                existing_dis = db.query(Disease).filter(Disease.raw_class_name == dis["raw_class"]).first()
                if not existing_dis:
                    d_obj = Disease(
                        crop_id=crop_obj.id,
                        disease_name=dis["disease"],
                        raw_class_name=dis["raw_class"],
                        is_healthy=str(dis["status"] == "Healthy"),
                        symptoms=dis.get("symptoms"),
                        causes=dis.get("causes"),
                        prevention=dis.get("prevention"),
                        treatment=dis.get("treatment"),
                        severity=dis.get("severity", "Moderate"),
                        image_url=crop_images.get(crop_name)
                    )
                    db.add(d_obj)
                    db.commit()

        print(f"Database seeded successfully with {len(unique_crops)} crops and {len(PLANT_VILLAGE_CLASSES)} diseases.")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        if close_db:
            db.close()

if __name__ == "__main__":
    seed_database()
