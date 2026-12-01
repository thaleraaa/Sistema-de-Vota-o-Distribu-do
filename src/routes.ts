import { Router, Request, Response } from "express";
import { CreateCandidateController } from "./controller/Candidate/CreateCandidateController";
import { CreateVoteController } from "./controller/Vote/CreateVoteController";
import { GetVoteCandidateController } from "./controller/Candidate/GetVoteCandidateController";

const router = Router()

router.get('/test', (request: Request, response: Response ) => {
    return response.json({ok: true})
})

router.get('/health', (request: Request, response: Response) => {
    return response.json({ status: 'ok', hostname: process.env.HOSTNAME });
});


router.post('/candidate', new CreateCandidateController().handle);
router.post('/vote', new CreateVoteController().handle);
router.get('/votes', new GetVoteCandidateController().handle);


export { router };