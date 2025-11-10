import express from "express";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express4";
import cors from "cors";
import dotenv from "dotenv";
import { typeDefs } from "./graphql/schema";
import { resolvers } from "./graphql/resolver";
import { getAuthContext } from "./middlewares/auth";
import { testConnection } from "./config/database";
import { logger } from "./utils/logger";

dotenv.config();

async function startServer() {
    const app = express();
    const PORT = process.env.PORT || 4000;

    app.use(cors());
    app.use(express.json());

    await testConnection();
    logger.info("Database connection established");

    const server = new ApolloServer({
        typeDefs,
        resolvers
    });

    await server.start();
    logger.info("Apollo Server started");

    app.use(
        "/graphql",
        expressMiddleware(server, {
            context: async ({ req }) => {
                const ctx = await getAuthContext({ req });
                return { ...ctx, req };
            }
        })
    );

    app.get("/health", (_, res) => res.json({ status: "OK" }));

    app.listen(PORT, () => {
        logger.info(`API running → http://localhost:${PORT}/graphql`);
    });
}

startServer().catch((err) => {
    logger.error("Server failed to start", err);
});
