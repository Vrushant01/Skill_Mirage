const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI("AIzaSyAJQttjuqDDOkCy3pbpjj_MeMkRxaogq2c");

async function run() {

  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash"
  });

  const result = await model.generateContent("Explain Artificial Intelligence simply");

  const response = await result.response;

  console.log(response.text());
}

run();