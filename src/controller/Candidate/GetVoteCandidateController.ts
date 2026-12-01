import { Request, Response } from "express";
import { GetVoteCandidateService } from "../../services/Candidate/GetVoteCandidateService";

class GetVoteCandidateController {
    async handle (request: Request, response: Response) {
        const getVoteCandidateService = new GetVoteCandidateService();
        const votes = await getVoteCandidateService.execute();
        return response.status(200).json(votes);
    }
}

export { GetVoteCandidateController }