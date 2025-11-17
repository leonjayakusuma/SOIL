import { getSOILInfo, setSOILItem } from "@/SoilInfo";
import { Tokens } from "@shared/types";

export * from "./Item";
export * from "./User";

export type Res<T> = {
    data?: T;
    msg: string;
    isError: boolean;
    status: number;
};

/* Higher order function to fetch data from the server */
export async function tryCatchHandler<BodyType, ResponseDataType>(
    url: string,
    body: BodyType = {} as BodyType,
    method: "GET" | "POST" = "POST",
    needAuth: boolean = false,
): Promise<Res<ResponseDataType>> {
    try {
        const options: RequestInit = {
            method,
            headers: {
                Authorization: needAuth
                    ? `Bearer ${getSOILInfo().userInfo?.accessToken}`
                    : "",
                "Content-Type": "application/json",
            },
        };
        if (method === "POST") {
            options.body = JSON.stringify(body);
        }
        const response = await fetch(url, options);

        const jsonResponse = (await response.json()) as {
            msg: string;
            data: ResponseDataType;
        };

        console.log({ response, jsonResponse });

        return {
            data: jsonResponse.data,
            msg: jsonResponse.msg,
            isError: !response.ok,
            status: response.status,
        };
    } catch (error) {
        console.error(error); // Only for debugging purposes
    }

    return {
        msg: "An unexpected error occurred.",
        isError: true,
        status: 500,
    };
}

/* Higher order function to fetch data from the server with authorization */
export async function tryCatchHandlerAuth<BodyType, ResponseDataType>(
    url: string,
    body: BodyType = {} as BodyType,
    method: "GET" | "POST" = "POST",
): Promise<Res<ResponseDataType>> {
    const res = await tryCatchHandler<BodyType, ResponseDataType>(
        url,
        body,
        method,
        true,
    );
    console.log(res);
    if (res.status === 401) {
        // Access token expired
        // So request a new one
        const currAccessToken = getSOILInfo().userInfo?.accessToken ?? "";
        const currRefreshToken = getSOILInfo().userInfo?.refreshToken ?? "";

        const newAccessTokenRes = await tryCatchHandler<Tokens, string>(
            "/api/getNewAccessToken",
            {
                accessToken: currAccessToken,
                refreshToken: currRefreshToken,
            },
        );
        console.log("getting new access token");
        if (!newAccessTokenRes.data || newAccessTokenRes.isError) {
            return {
                msg: "Session expired. Please login again",
                isError: true,
                status: newAccessTokenRes.status,
            };
        }

        // Update the access token
        const userInfo = getSOILInfo().userInfo;
        if (userInfo) {
            setSOILItem("userInfo", {
                ...userInfo,
                accessToken: newAccessTokenRes.data,
            });
        } else {
            console.error("Unexpected error occurred when updating tokens");
        }

        return tryCatchHandler(url, body, method, true);
    }
    return res;
}
