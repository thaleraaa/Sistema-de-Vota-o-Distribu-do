import { prisma } from "../../prisma";

class GetVoteCandidateService {
    async execute() {
        const candidates = await prisma.candidate.findMany();

        const result = await Promise.all(
            candidates.map(async c => {
                const votes = await prisma.vote.count({
                    where: { candidate_id: c.id }
                });
                return { name: c.name, party: c.party, votes };
            })
        );

        return {
            candidates: result,
            hostname: process.env.HOSTNAME 
        };
    }
}

export { GetVoteCandidateService }