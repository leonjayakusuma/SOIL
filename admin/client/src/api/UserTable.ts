import { ProfileInfo } from "@shared/types";

export function BanUnbanUserGraphQL(requestBody: string) {
    fetch("/graphql", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: requestBody,
    })
        .then((response) => {
            console.log(response);
            return response.json();
        })
        .then((data) => {
            console.log(data.data);
            // setUsers(data.data.getAllUsers);
        })
        .catch((error) => {
            console.error(error);
        });
}

export function fetchUserDataGraphQL(
    getUserQuery: string,
    setUsers: React.Dispatch<React.SetStateAction<ProfileInfo[]>>,
) {
    fetch("/graphql", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify({ query: getUserQuery }),
    })
        .then((response) => {
            // console.log(response);
            return response.json();
        })
        .then((data) => {
            // console.log(data.data.getAllUsers);
            setUsers(data.data.getAllUsers);
        })
        .catch((error) => {
            console.error(error);
        });
}
