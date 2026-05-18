import { supabase } from "./supabase";

export async function saveAssessment(
  assessment: any
) {
  try {
    // ==============================
    // DEBUG LOGS
    // ==============================

    console.log(
      "INSERTING INTO DB:",
      assessment
    );

    console.log(
      "RISK SCORE VALUE:",
      assessment.risk_score
    );

    // ==============================
    // SUPABASE INSERT
    // ==============================

    const { data, error } =
      await supabase
        .from("assessments")
        .insert([assessment])
        .select();

    // ==============================
    // ERROR HANDLING
    // ==============================

    if (error) {
      console.error(
        "SUPABASE INSERT ERROR:",
        JSON.stringify(
          error,
          null,
          2
        )
      );

      throw error;
    }

    // ==============================
    // SUCCESS LOG
    // ==============================

    console.log(
      "ASSESSMENT SAVED SUCCESSFULLY:"
    );

    console.log(data);

    return data;
  } catch (err) {
    console.error(
      "DATABASE SAVE FAILED:",
      err
    );

    throw err;
  }
}