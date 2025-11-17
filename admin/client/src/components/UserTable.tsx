import {
    DataGrid,
    GridRowsProp,
    GridColDef,
    GridActionsCellItem,
    GridRowId,
} from "@mui/x-data-grid";
import BlockIcon from "@mui/icons-material/Block";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import {
    useEffect,
    useState
} from "react";
import { ProfileInfo } from "@shared/types";
import { Typography } from "@mui/material";
import { useQuery } from "@apollo/client/react/hooks/useQuery";
import { gql } from "@apollo/client/core";
import { useMutation } from "@apollo/client/react/hooks/useMutation";

const defaultUserRows: GridRowsProp = [
    {
        id: 1,
        name: "John Doe",
        isBlocked: false,
    },
    {
        id: 2,
        name: "Jane Doe",
        isBlocked: true,
    },
    {
        id: 3,
        name: "Jim Doe",
        isBlocked: false,
    },
];

const GET_ALL_USERS = gql`
    query {
        getAllUsers {
            id
            name
            isBlocked
        }
    }
`

const BLOCK_USER = gql`
    mutation BlockUser(
        $userId: Int!,
        $blockStatus: Boolean!
    ) {
        blockUser(
            userId: $userId,
            blockStatus: $blockStatus
        )
    }
`;

/**
 * The UserTableComponent is a functional component that manages the state and behavior of a user table. 
 * It uses the useState hook to maintain a local state variable, 'users', which is an array of ProfileInfo objects. 
 * The initial state is set to 'defaultUserRows'. 
 * The useQuery hook is used to fetch all users from the server, and the useMutation hook is used to block a user. 
 * The 'blockUser' mutation takes a user ID and a block status as parameters. 
 * The loading and error states of both the query and mutation are tracked for conditional rendering.
 */
export default function UserTableComponent() {
    const [users, setUsers] = useState<ProfileInfo[]>(
        defaultUserRows as ProfileInfo[],
    );

    const { loading: getUsersLoading, error: getUsersError, data } = useQuery(GET_ALL_USERS);
    const [blockUser, { loading: blockUserLoading, error: blockUserError }] = useMutation(BLOCK_USER);


    useEffect(() => {
        if (data && data.getAllUsers) {
            setUsers(data.getAllUsers as ProfileInfo[]);
        }
    }, [data])

    const handleBanUnbanClick = (id: GridRowId, isBlocked: boolean) => () => {
        blockUser({
            variables: {
                userId: id,
                blockStatus: isBlocked,
            }
        }).then(() => {
            setUsers(prevUsers =>
                prevUsers.map((user: ProfileInfo) =>
                    user.id === id ?
                        { ...user, isBlocked: !isBlocked } :
                        user
                )
            );
        })


    };

    const columns: GridColDef[] = [
        { field: "id", headerName: "ID", width: 150 },
        { field: "name", headerName: "Name", width: 150 },
        // { field: 'email', headerName: "Email", width: 300 },
        // { field: 'dateJoined', headerName: "Date Joined", width: 150 },
        { field: "isBlocked", headerName: "Blocked", width: 150 },
        {
            field: "actions",
            type: "actions",
            headerName: "Actions",
            width: 150,
            cellClassName: "actions",
            getActions: (params) => {
                const { id, isBlocked } = params.row;
                return [
                    <GridActionsCellItem
                        label="Delete"
                        sx={{
                            color: isBlocked ? "green" : "red",
                        }}
                        icon={isBlocked ? <LockOpenIcon /> : <BlockIcon />}
                        onClick={handleBanUnbanClick(id, isBlocked)}
                    />,
                ];
            },
        },
    ];

    return (
        <section>
            <Typography variant="h4" component={"h2"} sx={{ mb: 3 }}>Users</Typography>
            {
                blockUserLoading ? <p>Blocking user...</p> :
                    blockUserError ? <p>Block User Error: {blockUserError.message}</p> : null
            }
            {
                getUsersLoading ? <p>Loading user list from database...</p> :
                    getUsersError ? <p>Get Users Error: {getUsersError.message}</p> :
                        <DataGrid
                            sx={{
                                width: "100%",
                                height: 300,
                                boxShadow: 2,
                                border: 2,
                                borderColor: "primary.light",
                                color: "black",
                                background: "white",
                                "& .MuiDataGrid-cell:hover": {
                                    color: "primary.main",
                                },
                                "& .MuiDataGrid-columnHeaderTitleContainer": {
                                    color: "black",
                                },
                            }}
                            rows={users}
                            columns={columns}
                        />

            }

        </section>
    );
}
