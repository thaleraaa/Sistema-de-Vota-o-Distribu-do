import { prisma } from "../../prisma";
import { VoteRequest } from "../../models/interfaces/Vote/VoteRequest";

class CreateVoteService {
    async execute({CPF, candidate_id}: VoteRequest) {
        if (!CPF || !candidate_id) {
            throw new Error ("Dados faltando.");
        }

        const vote = await prisma.vote.create({
            data: {
                CPF: CPF,
                candidate_id: candidate_id
            }
        });

        return vote;

    }
}

export { CreateVoteService }