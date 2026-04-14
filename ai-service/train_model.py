import pickle
import random
import os

# Dummy model training script
def train():
    print("Training pseudo-model for employability scoring...")
    model_data = {
        "base_score": 50,
        "skill_weight": 2.5,
        "cgpa_weight": 5.0
    }
    
    os.makedirs('models', exist_ok=True)
    with open('models/model.pkl', 'wb') as f:
        pickle.dump(model_data, f)
    print("Model trained and saved to models/model.pkl")

if __name__ == '__main__':
    train()
