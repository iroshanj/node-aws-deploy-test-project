import { Router } from "express";
import { Request, Response } from "express";


const router = Router();

router.post("/", (req: Request, res: Response) => {

    res.json({ message: "User created", data: '' });
});

router.get("/", (req: Request, res: Response) => {
    res.json({ message: "User list", data: '' });
});

router.delete("/:id", (req: Request, res: Response) => {
    const userId = req.params.id;
    res.json({ message: `User with id ${userId} deleted` });
});

export default router;