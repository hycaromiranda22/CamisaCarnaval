import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  const sql = neon(process.env.DATABASE_URL);

  try {
    if (req.method === 'GET') {
      const flores = await sql`
        SELECT id, pai, mae, cor, pos_x, pos_y, criado_em
        FROM flores
        ORDER BY id ASC
        LIMIT 500
      `;
      return res.status(200).json(flores);
    }

    if (req.method === 'POST') {
      const { pai, mae, cor } = req.body || {};
      const nomePai = (pai || '').trim().slice(0, 40);
      const nomeMae = (mae || '').trim().slice(0, 40);

      if (!nomePai && !nomeMae) {
        return res.status(400).json({ error: 'Informe pelo menos o nome do pai ou da mãe.' });
      }

      const coresValidas = ['amarelo', 'rosa', 'roxo', 'branco'];
      const corFinal = coresValidas.includes(cor) ? cor : 'amarelo';

      // Gera posição aleatória dentro da copa da árvore (SVG 400x480)
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.sqrt(Math.random());
      const pos_x = +(200 + Math.cos(angle) * radius * 135).toFixed(1);
      const pos_y = +(145 + Math.sin(angle) * radius * 88).toFixed(1);

      const [nova] = await sql`
        INSERT INTO flores (pai, mae, cor, pos_x, pos_y)
        VALUES (${nomePai || null}, ${nomeMae || null}, ${corFinal}, ${pos_x}, ${pos_y})
        RETURNING id, pai, mae, cor, pos_x, pos_y, criado_em
      `;

      return res.status(201).json(nova);
    }

    return res.status(405).json({ error: 'Método não permitido' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro ao acessar o banco de dados' });
  }
}