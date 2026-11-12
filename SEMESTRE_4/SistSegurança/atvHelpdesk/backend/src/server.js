import dotenv from "dotenv";

dotenv.config();

const { default: app } = await import("./app.js");
const { db } = await import("./config/database.js");
const PORT = Number(process.env.PORT) || 3000;

let servidor;

async function iniciarServidor() {
    try {
        
        const conexao = await db.getConnection();

        console.log("Banco de dados conectado com sucesso!");

        conexao.release();

        servidor = app.listen(PORT, () => {
            console.log(
                `Servidor rodando em: http://localhost:${PORT}`
            );
        });

        servidor.on("error", (error) => {
            console.error("Erro ao iniciar o servidor:", error.message);
            process.exit(1);
        });

    } catch (error) {
        console.error(
            "Erro ao iniciar a aplicação:",
            error.message
        );

        await db.end().catch(() => {});

        process.exit(1);
    }
}

async function encerrarServidor(sinal) {
    console.log(`\nRecebido ${sinal}. Encerrando aplicação...`);

    try {
        if (servidor) {
            await new Promise((resolve, reject) => {
                servidor.close((error) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            });
        }

        await db.end();

        console.log("Servidor e conexões encerrados com sucesso.");

        process.exit(0);

    } catch (error) {
        console.error(
            "Erro ao encerrar a aplicação:",
            error.message
        );

        process.exit(1);
    }
}

process.on("SIGINT", () => encerrarServidor("SIGINT"));

process.on("SIGTERM", () => encerrarServidor("SIGTERM"));

iniciarServidor();
