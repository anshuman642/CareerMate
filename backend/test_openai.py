from dotenv import load_dotenv
import os
from openai import OpenAI

load_dotenv(".env", override=True)

api_key = os.getenv("OPENAI_API_KEY")

print("KEY FOUND:", bool(api_key))
print("KEY LENGTH:", len(api_key) if api_key else 0)

client = OpenAI(api_key=api_key)

try:
    response = client.chat.completions.create(
        model="gpt-5-mini",
        messages=[
            {
                "role": "user",
                "content": "Say hello in one short sentence."
            }
        ]
    )

    print("SUCCESS")
    print(response.choices[0].message.content)

except Exception as e:
    print("ERROR TYPE:", type(e).__name__)
    print("ERROR:")
    print(str(e))