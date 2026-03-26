import mammoth from "mammoth";
import OpenAI from "openai";

// Initialize OpenAI (optional)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function GET() {
  return new Response(
    JSON.stringify({ message: "API working ✅" }),
    { status: 200 }
  );
}

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("resume");

    if (!file) {
      return new Response(
        JSON.stringify({ error: "No file uploaded" }),
        { status: 400 }
      );
    }

    let text = "";

    // ✅ DOCX support
    if (file.name.endsWith(".docx")) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    }

    // ✅ TXT support
    else if (file.name.endsWith(".txt")) {
      text = await file.text();
    }

    // ⚠️ PDF fallback
    else if (file.name.endsWith(".pdf")) {
      return new Response(
        JSON.stringify({
          error: "PDF parsing not supported yet. Please upload .docx or .txt",
        }),
        { status: 200 }
      );
    }

    const lowerText = text.toLowerCase();

    // 🎯 Skill list
    const skills = [
      "javascript",
      "react",
      "node",
      "python",
      "sql",
      "mongodb",
      "next.js",
      "tailwind",
      "express",
      "html",
      "css"
    ];

    // ✅ Detect skills
    const foundSkills = skills.filter(skill =>
      lowerText.includes(skill)
    );

    const missingSkills = skills.filter(skill =>
      !foundSkills.includes(skill)
    );

    const score = Math.min(100, foundSkills.length * 10);

    // 🤖 AI Suggestions (Fallback + Optional AI)
    let suggestions = `
• Add projects related to missing skills: ${missingSkills.join(", ")}
• Improve your resume with measurable achievements
• Include more technical keywords for ATS optimization
• Highlight real-world experience and internships
`;

    try {
      const aiResponse = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "user",
            content: `Give 3 short resume improvement tips:\n${text}`,
          },
        ],
      });

      // If API works → override fallback
      suggestions = aiResponse.choices[0].message.content;

    } catch (err) {
      console.error("AI ERROR (using fallback):", err.message);
    }

    return new Response(
      JSON.stringify({
        score,
        foundSkills,
        missingSkills,
        suggestions,
      }),
      { status: 200 }
    );

  } catch (error) {
    console.error("SERVER ERROR:", error);

    return new Response(
      JSON.stringify({ error: "Error analyzing resume" }),
      { status: 500 }
    );
  }
}