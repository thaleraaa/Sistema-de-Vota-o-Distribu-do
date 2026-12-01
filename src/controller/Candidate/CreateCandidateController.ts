import { Request, Response } from "express";
import { CreateCandidateService } from "../../services/Candidate/CreateCandidateService";
import { CandidateRequest } from "../../models/interfaces/Candidate/CandidateRequest";

class CreateCandidateController {
    async handle (request: Request, response: Response) {
        const {name, party} : CandidateRequest = request.body;
        const createCandidateService = new CreateCandidateService();
        const newCandidate = await createCandidateService.execute({name, party});
        return response.status(201).json(newCandidate);
    }
}

export { CreateCandidateController }