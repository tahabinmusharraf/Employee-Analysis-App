import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export const GetCurrentUser = createParamDecorator(
    (data, context: ExecutionContext)=>{
        // declare the request variable 
        const request = context.switchToHttp().getRequest();

        // if not data return the user
        if (!data) return request.user;

        // if there is data return the user of that data
        return request.user['data'];
    }
)