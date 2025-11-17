import { GridActionsCellItem } from "@mui/x-data-grid/components/cell/GridActionsCellItem";
import { GridColDef } from "@mui/x-data-grid/models/colDef/gridColDef";
import { GridRowId, GridRowsProp } from "@mui/x-data-grid/models/gridRows";
import DeleteIcon from "@mui/icons-material/Delete";
import { DataGrid } from "@mui/x-data-grid/DataGrid/DataGrid";
import { useEffect, useState } from "react";
import { Item } from "@shared/types";
import Typography from "@mui/material/Typography/Typography";
import { gql } from "@apollo/client/core";
import { useQuery } from "@apollo/client/react/hooks/useQuery";
import { useMutation } from "@apollo/client/react/hooks/useMutation";
import AddItemButton from "./AddItemButton";
import AddItemForm from "./AddItemForm";
import { Modal } from "@mui/material";

const defaultItemRows: GridRowsProp = [
    {
        id: 1,
        title: "Item 1",
        desc: "This is item 1",
        tags: ["tag1", "tag2"],
        price: 100,
        discount: 10,
        reviewRating: 4.5,
        reviewCount: 10,
        isSpecial: true,
    },
    {
        id: 2,
        title: "Item 2",
        desc: "This is item 2",
        tags: ["tag3", "tag4"],
        price: 200,
        discount: 20,
        reviewRating: 4.0,
        reviewCount: 20,
        isSpecial: false,
    },
    {
        id: 3,
        title: "Item 3",
        desc: "This is item 3",
        tags: ["tag5", "tag6"],
        price: 300,
        discount: 30,
        reviewRating: 4.7,
        reviewCount: 30,
        isSpecial: true,
        imgUrl: "http://example.com/item3.jpg",
    },
    {
        id: 4,
        title: "Item 4",
        desc: "This is item 4",
        tags: ["tag5", "tag6"],
        price: 370,
        discount: 35,
        reviewRating: 4.9,
        reviewCount: 31,
        isSpecial: true,
        imgUrl: "http://example.com/item3.jpg",
    },
];

const GET_ALL_ITEMS = gql`
    query GetAllItems {
        getAllItems {
            id
            title
            desc
            tags
            price
            discount
            reviewRating
            reviewCount
            isSpecial
            imgUrl
        }
    }
`;

const DELETE_ITEM = gql`
    mutation DeleteItem($deleteItemId: Int!) {
        deleteItem(id: $deleteItemId)
    }
`;

const EDIT_ITEM = gql`
    mutation EditItem($editItemId: Int!, $item: FullItemInput!) {
        editItem(id: $editItemId, item: $item)
    }
`;

/**
 * The ItemTableComponent is a functional component that manages the state and behavior of an item table.
 * It uses the useState hook to maintain local state variables, 'items' and 'isFormOpen'.
 * The 'items' state holds an array of Item objects, initially set to 'defaultItemRows'.
 * The 'isFormOpen' state tracks whether the form for editing an item is open.
 * The useQuery hook is used to fetch all items from the server, and the useMutation hook is used to delete an item.
 * The 'deleteItem' mutation takes an item ID as a parameter.
 * The loading and error states of both the query and mutation are tracked for conditional rendering.
 */
export default function ItemTableComponent() {
    const [items, setItems] = useState<Item[]>(defaultItemRows as Item[]);
    const [isFormOpen, setIsFormOpen] = useState<boolean>(false);

    const {
        loading: getItemsLoading,
        error: getItemsError,
        data,
    } = useQuery(GET_ALL_ITEMS);
    const [
        deleteItemGQL,
        { loading: deleteItemLoading, error: deleteItemError },
    ] = useMutation(DELETE_ITEM);
    const [
        updateItemGQL,
        { loading: updateItemLoading, error: updateItemError },
    ] = useMutation(EDIT_ITEM);

    const handleDeleteClick = (id: GridRowId) => () => {
        deleteItemGQL({
            variables: {
                deleteItemId: id,
            },
        }).then(() => {
            setItems((prevItems) =>
                prevItems.filter((item: Item) => item.id !== id),
            );
        });
    };

    const processRowUpdate = (newRow: Item) => {
        const updatedRow = { ...newRow };
        // console.log(updatedRow);
        const itemsTemp = items.map((item) =>
            item.id === newRow.id ? updatedRow : item,
        );
        console.log(updatedRow);
        // updateItemQuantityFromCart(updatedRow.item.id, updatedRow.quantity);


        updateItemGQL({
            variables: {
                editItemId: updatedRow.id,
                item: {
                    title: updatedRow.title,
                    desc: updatedRow.desc,
                    tags: Array.isArray(updatedRow.tags)
                        ? updatedRow.tags
                        : (updatedRow.tags as unknown as string).split(","),
                    price: updatedRow.price,
                    discount: updatedRow.discount,
                    isSpecial: updatedRow.isSpecial,
                    imgUrl: updatedRow.imgUrl ?? "",
                },
            },
        });
        setItems(itemsTemp);
        return updatedRow;
    };

    useEffect(() => {
        if (data && data.getAllItems) {
            const itemsFromGQL = data.getAllItems;
            console.log(itemsFromGQL);
            setItems(data.getAllItems as Item[]);
        }
    }, [data]);

    const columns: GridColDef[] = [
        {
            field: "id",
            headerName: "ID",
            width: 150,
        },
        {
            field: "title",
            headerName: "Title",
            width: 150,
            editable: true,
        },
        {
            field: "desc",
            headerName: "Description",
            width: 450,
            editable: true,
        },
        {
            field: "tags",
            headerName: "Tags",
            width: 150,
            editable: true,
        },
        {
            field: "price",
            type: "number",
            headerName: "Price",
            width: 150,
            editable: true,
        },
        {
            field: "discount",
            type: "number",
            headerName: "Discount",
            width: 150,
            editable: true,
        },

        {
            field: "reviewRating",
            type: "number",
            headerName: "Review Rating",
            width: 150,
        },

        {
            field: "reviewCount",
            type: "number",
            headerName: "Review Count",
            width: 150,
        },

        {
            field: "isSpecial",
            type: "boolean",
            headerName: "Is Special",
            width: 150,
            editable: true,
        },

        // { field: 'email', headerName: "Email", width: 300 },
        // { field: 'dateJoined', headerName: "Date Joined", width: 150 },
        {
            field: "imgUrl",
            headerName: "Image URL",
            width: 150,
            editable: true,
        },
        {
            field: "actions",
            type: "actions",
            headerName: "Actions",
            width: 150,
            cellClassName: "actions",
            getActions: (params) => {
                const { id } = params.row;
                return [
                    <GridActionsCellItem
                        label="Delete"
                        sx={{
                            color: "red",
                        }}
                        icon={<DeleteIcon />}
                        onClick={handleDeleteClick(id)}
                    />,
                ];
            },
        },
    ];
    return (
        <section>
            <Typography variant="h4" component={"h2"} sx={{ mb: 3 }}>
                Items
            </Typography>
            {deleteItemLoading ? (
                <p>Deleting item...</p>
            ) : deleteItemError ? (
                <p>Delete Item Error: {deleteItemError.message}</p>
            ) : null}
            {updateItemLoading ? (
                <p>Updating item...</p>
            ) : updateItemError ? (
                <p>Update Item Error: {updateItemError.message}</p>
            ) : null}
            {getItemsLoading ? (
                <p>Loading item list from database...</p>
            ) : getItemsError ? (
                <p>Get Items Error: {getItemsError.message}</p>
            ) : (
                <>
                    <DataGrid
                        sx={{
                            width: "100%",
                            height: 500,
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
                            mb: 5,
                        }}
                        getRowHeight={() => "auto"}
                        rows={items}
                        columns={columns}
                        processRowUpdate={processRowUpdate}
                        onProcessRowUpdateError={(params) =>
                            console.log(params)
                        }
                    />
                    <AddItemButton setIsFormOpen={setIsFormOpen} />
                    {/* {isFormOpen ?
                                <AddItemForm></AddItemForm> :
                                null
                            } */}
                    <Modal
                        open={isFormOpen}
                        onClose={() => setIsFormOpen(false)}
                    >
                        <AddItemForm
                            setIsFormOpen={setIsFormOpen}
                            setItems={setItems}
                        />
                    </Modal>
                </>
            )}
        </section>
    );
}
