import database = require("../database");

export class PartieController {
  public async getAllParties() {
    const pool = database.Database.getPool();
    const result = await pool.query(`
                SELECT 
                    p.id, 
                    p.nom_partie,
                    JSON_AGG(
                        JSON_BUILD_OBJECT(
                        'idQuestion', q.id,
                        'question', q.question,
                        'motIndice', q.mot_indice
                        )
                    ) as liste_questions
                FROM pcst.parties p
                JOIN pcst.questions q ON q.id = ANY(p.ids_questions)
                GROUP BY p.id, p.nom_partie
                ORDER BY p.id
                `);
    return result.rows;
  }

  public async createNewPartie(partie: any) {
    const pool = database.Database.getPool();
    await pool.query({
      text: `
        INSERT INTO pcst.parties(nom_partie, ids_questions)
        VALUES ($1, $2)
      `,
      values: [partie.nomPartie, partie.idsQuestions],
    });
  }

  public async getPartieById(idPartie: any) {
    const pool = database.Database.getPool();
    const result = await pool.query({
      text: `SELECT 
              q.question,
              q.mot_indice,
              q.bonne_reponse,
              q.reponses
              FROM pcst.questions q
              WHERE q.id IN (
                SELECT UNNEST(p.ids_questions) 
                FROM pcst.parties p
                WHERE p.id = $1
              )
              ORDER BY q.id`,
      values: [idPartie],
    });

    return result.rows;
  }
}
