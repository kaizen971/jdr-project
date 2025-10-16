require('dotenv').config();
const { GoogleGenAI, Modality } = require("@google/genai");
const fs = require("node:fs");

async function main() {


  const ai = new GoogleGenAI({
    apiKey: ""
  });

  const prompt =
  "Create a picture of a JDR Theme with this situation Depuis les toits, Jordan observe la scène horrifiante : Dame Elara encerclée, l'enfant terrifié, les villageois corrompus aux yeux rouges. Il a l'avantage de la surprise. Mais quelque chose ne va pas. Son bras gauche le démange terriblement depuis qu'il est entré dans le village. En baissant les yeux, il aperçoit avec horreur une marque sombre qui pulse doucement sous sa peau - des veines noires qui se propagent lentement comme des racines maléfiques. La même marque qu'il a vue sur les villageois corrompus. 'Non... pas moi...' murmure-t-il. Dame Elara lève soudain les yeux vers lui, comme si elle sentait sa présence. 'Jordan ! Descends vite, je peux t'aider ! Mais nous n'avons pas beaucoup de temps !'"

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: prompt,
  });
  for (const part of response.candidates[0].content.parts) {
    if (part.text) {
      console.log(part.text);
    } else if (part.inlineData) {
      const imageData = part.inlineData.data;
      const buffer = Buffer.from(imageData, "base64");
      fs.writeFileSync("gemini-native-image.png", buffer);
      console.log("Image saved as gemini-native-image.png");
    }
  }
}

main();