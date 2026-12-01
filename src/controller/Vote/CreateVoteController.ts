import { Request, Response } from "express";
import { CreateVoteService } from "../../services/Vote/CreateVoteService";
import { VoteRequest } from "../../models/interfaces/Vote/VoteRequest";

class CreateVoteController {
    async handle (request: Request, response: Response) {
        const {CPF, candidate_id} : VoteRequest = request.body;
        const createVoteService = new CreateVoteService();
        const newVote = await createVoteService.execute({CPF, candidate_id});
        return response.status(201).json(newVote);
    }
}

export { CreateVoteController }