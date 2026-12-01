import { CandidateRequest } from "../../models/interfaces/Candidate/CandidateRequest";
import { prisma } from "../../prisma";

class CreateCandidateService {
    async execute({name, party}:CandidateRequest) {
        if(!name || !party) {
            throw new Error ("Dados faltando.");
        }

        const candidate = await prisma.candidate.create({
            data: {
                name: name,
                party: party
            }
        });

        return candidate

    }
}

export { CreateCandidateService }