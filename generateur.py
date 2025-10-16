from google import genai
from google.genai import types
from PIL import Image
from io import BytesIO

client = genai.Client()

prompt = (
    "JDR Theme: Jordan arrive aux abords de Cendrelac, son village natal qu'il n'a pas revu depuis des mois. Le soleil couchant projette des ombres étranges sur les toits, et une fumée noire s'élève de la place centrale. Le message urgent de la maire, Dame Elara, était simple mais troublant : 'Reviens immédiatement. Le village a besoin de toi. Quelque chose de terrible se prépare.' En approchant de la porte principale, Jordan remarque que les gardes habituels ne sont pas à leur poste. Un silence anormal pèse sur les rues. Soudain, un cri perçant déchire la nuit, suivi d'un grondement inhumain."
)

response = client.models.generate_content(
    model="gemini-2.5-flash-image",
    contents=[prompt],
)

for part in response.candidates[0].content.parts:
    if part.text is not None:
        print(part.text)
    elif part.inline_data is not None:
        image = Image.open(BytesIO(part.inline_data.data))
        image.save("generated_image.png")