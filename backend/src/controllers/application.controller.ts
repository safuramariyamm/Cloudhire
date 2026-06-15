import { Request, Response } from 'express';
import { applicationService } from '../services/application.service';
import { sendResponse } from '../utils/apiResponse';

export class ApplicationController {
  async apply(req: Request, res: Response) {
    const application = await applicationService.applyToJob(
      req.user!.userId,
      req.params.jobId,
      req.body
    );
    return sendResponse(res, 201, 'Application submitted successfully', application);
  }

  async withdraw(req: Request, res: Response) {
    const application = await applicationService.withdrawApplication(
      req.user!.userId,
      req.params.id
    );
    return sendResponse(res, 200, 'Application withdrawn', application);
  }

  async updateStatus(req: Request, res: Response) {
    const application = await applicationService.updateApplicationStatus(
      req.user!.userId,
      req.params.id,
      req.body.status,
      req.body.note
    );
    return sendResponse(res, 200, 'Application status updated', application);
  }

  async getMyCandidateApplications(req: Request, res: Response) {
    const applications = await applicationService.getCandidateApplications(
      req.user!.userId,
      req.query.status as string
    );
    return sendResponse(res, 200, 'Applications retrieved', applications);
  }

  async getEmployerApplications(req: Request, res: Response) {
    const result = await applicationService.getEmployerApplications(
      req.user!.userId,
      req.query.jobId as string,
      req.query.status as string,
      req.query.page ? Number(req.query.page) : 1,
      req.query.limit ? Number(req.query.limit) : 20
    );
    return sendResponse(res, 200, 'Applications retrieved', result.applications, result.meta);
  }
}

export const applicationController = new ApplicationController();
