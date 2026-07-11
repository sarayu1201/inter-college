const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
const { spawn } = require("child_process");
const fs = require("fs");
const { Question } = require("./models");

// Load .env configuration
dotenv.config();

const handleSuccessfulParse = async (filename, exam_type, sub_type) => {
  try {
    const filenameWithoutExt = path.basename(filename, path.extname(filename));
    const jsonPath = path.join(__dirname, "..", "exam_parser", "output_json", `${filenameWithoutExt}.json`);
    
    if (!fs.existsSync(jsonPath)) {
      console.error(`[Ingest] JSON output not found for ${filename} at ${jsonPath}`);
      return;
    }
    
    const fileContent = fs.readFileSync(jsonPath, "utf8");
    const parsed = JSON.parse(fileContent);
    
    if (parsed && Array.isArray(parsed.questions)) {
      console.log(`[Ingest] Ingesting ${parsed.questions.length} questions from ${filename}...`);
      
      const bulkOps = parsed.questions.map((q) => {
        const letter = q.correct_letter || q.correct_answer || "";
        const cleanLetter = letter.trim().toLowerCase();
        let correctIndex = -1;
        if (cleanLetter === "a") correctIndex = 0;
        else if (cleanLetter === "b") correctIndex = 1;
        else if (cleanLetter === "c") correctIndex = 2;
        else if (cleanLetter === "d") correctIndex = 3;
        else if (cleanLetter === "e") correctIndex = 4;

        const optionStrings = Array.isArray(q.options)
          ? q.options.map(o => {
              if (typeof o === "object" && o !== null) {
                return o.text || o.option_text || "";
              }
              return String(o);
            })
          : [];
        let questionText = q.question_text || q.q;
        if (questionText && questionText.startsWith("ParsedQuestion:")) {
          questionText = questionText.replace("ParsedQuestion:", "").trim();
        }
        
        let mappedExamType = exam_type;
        let mappedSubType = sub_type;
        const fileLower = filename.toLowerCase();

        if (fileLower.includes("rrb-ntpc")) {
          mappedExamType = "RRB & Railways";
          mappedSubType = "RRB (NTPC)";
        } else if (fileLower.includes("ibps-po")) {
          mappedExamType = "Bank & Insurance";
          mappedSubType = "IBPS PO";
        } else if (fileLower.includes("ssc-cgl") || fileLower.includes("ssc cgl")) {
          mappedExamType = "SSC Exams";
          mappedSubType = "SSC CGL";
        } else if (fileLower.includes("sbi-po") || fileLower.includes("sbi po")) {
          mappedExamType = "Bank & Insurance";
          mappedSubType = "SBI PO";
        } else {
          mappedExamType = q.exam_type || exam_type;
          mappedSubType = q.sub_type || sub_type;
        }

        return {
          updateOne: {
            filter: { q: questionText, source_file: filename },
            update: {
              category: mappedExamType || "General",
              section: q.section || "General",
              q: questionText,
              options: optionStrings,
              correct: correctIndex !== -1 ? correctIndex : 0,
              correct_letter: letter.toUpperCase() || "A",
              explanation: q.explanation || "",
              exam_type: mappedExamType,
              sub_type: mappedSubType,
              question_number: q.question_number,
              source_file: filename,
              is_mock_eligible: true,
              is_quiz_only: false
            },
            upsert: true
          }
        };
      });
      
      if (bulkOps.length > 0) {
        const result = await Question.bulkWrite(bulkOps);
        console.log(`[Ingest] Successfully upserted ${result.upsertedCount + result.modifiedCount} questions into MongoDB for ${filename}.`);
      }
    }
  } catch (err) {
    console.error(`[Ingest] Error ingesting parsed file ${filename}:`, err);
  }
};

const run = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    console.log("[DB] Connecting to MongoDB...");
    await mongoose.connect(mongoUri);
    console.log("[DB] Connected to MongoDB successfully.");

    const queueDir = path.join(__dirname, "unprocessed_inputs", "bulk-queue");
    const pythonScriptPath = path.join(__dirname, "..", "exam_parser", "parser_script.py");

    const exam_type = "Banking";
    const sub_type = "SBI PO Prelims";

    console.log(`[Engine] Spawning Python parser script with input_dir: ${queueDir}...`);
    const pythonProcess = spawn("python", [
      "-u",
      pythonScriptPath,
      "--input_dir", queueDir,
      "--exam_type", exam_type,
      "--sub_type", sub_type
    ]);

    let stdoutBuffer = "";

    pythonProcess.stdout.on("data", async (data) => {
      const dataStr = data.toString();
      process.stdout.write(`[Python Stdout]: ${dataStr}`);
      
      stdoutBuffer += dataStr;
      let lines = stdoutBuffer.split("\n");
      stdoutBuffer = lines.pop();

      for (const line of lines) {
        if (line.startsWith("[PROGRESS] SUCCESS:")) {
          const filename = line.replace("[PROGRESS] SUCCESS:", "").trim();
          await handleSuccessfulParse(filename, exam_type, sub_type);
        }
      }
    });

    pythonProcess.stderr.on("data", (data) => {
      process.stderr.write(`[Python Stderr]: ${data.toString()}`);
    });

    pythonProcess.on("close", async (code) => {
      console.log(`[Engine] Python process finished with code ${code}`);
      
      // Flush remaining stdout buffer
      if (stdoutBuffer.trim().startsWith("[PROGRESS] SUCCESS:")) {
        const filename = stdoutBuffer.replace("[PROGRESS] SUCCESS:", "").trim();
        await handleSuccessfulParse(filename, exam_type, sub_type);
      }

      await mongoose.connection.close();
      console.log("[DB] Connection closed. Exiting.");
      process.exit(code);
    });

  } catch (err) {
    console.error("Runner failed:", err);
    process.exit(1);
  }
};

run();
