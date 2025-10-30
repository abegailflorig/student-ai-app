import { GoogleGenerativeAI } from "@genai/google";
import supabase from "./supabase";

const genAI = new GoogleGenerativeAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});

export async function studentsAnalyzer(subjectId) {
  try {
    //fetch subject
    const { data: subject } = await supabase
      .from("subjects")
      .select("name")
      .eq("id", subjectId)
      .single();

    const { data: grades, error } = await supabase
      .from("grades")
      .select(
        `
        prelim,
        midterm,
        semifinal,
        final,
        students ( first_name, last_name )
      `
      )
      .eq("subject_id", subjectId);

    if (error) throw error;

    //format grades into text
    const gradeText = grades
      .map(
        (g) =>
          `${g.students.first_name} ${g.students.last_name} - Prelim: ${g.prelim}, Midterm: ${g.midterm}, Semifinal: ${g.semifinal}, Final: ${g.final}`
      )
      .join("\n"); //Sends formatted data to Gemini

    const systemInstruction = `
      You are an academic performance analysis assistant.
      Your job is to analyze student grades objectively and return structured JSON only.
      - Never include explanations or text outside JSON.
      - Detect trends, performance levels, and who passed or failed.
      - A student passes if their average >= 75.
      - Output must be a valid JSON object, not markdown or prose.
    `;

    const prompt = `
      Analyze the following grades for "${subject.name}".
      Provide insights, trends, and list passed/failed students.
      Return JSON format only:
      {
        "analysis": "...summary...",
        "passedStudents": ["..."],
        "failedStudents": ["..."]
      }

      Grades:
      ${gradeText}
    `;

    //generate analysis via Gemini (GenAI SDK)
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const response = await model.generate({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    //extract text
    const text = response.output[0].content[0].text;
    const cleaned = text.replace(/```json|```/g, "").trim();

    return JSON.parse(cleaned);
  } catch (err) {
    console.error("AI Analysis Error:", err);
    return null;
  }
}
