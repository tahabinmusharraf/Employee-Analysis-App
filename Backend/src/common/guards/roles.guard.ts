import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import { Role } from "@prisma/client";
import { Observable } from "rxjs";
import { ROLES_KEY } from "../decorators/roles.decorator";

@Injectable()
export class RoleGuard implements CanActivate{
    constructor(private config: ConfigService, private reflector: Reflector){}

    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        // get the required roles set on the route 
        const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY,[
            context.getHandler(),
            context.getClass()
        ]);

        // if no roles specified allow access
        if(!requiredRoles || requiredRoles.length == 0){
            return true;
        }

        // get the user role request
        const {user} = context.switchToHttp().getRequest();
        
        if(!user || !requiredRoles.includes(user.role)) {
            throw new ForbiddenException("You cannot access this route")
        };

        // user.role must match one of the requiredRoles
        return requiredRoles.includes(user.role);
    } 
}