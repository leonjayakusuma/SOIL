// import { gql } from "@apollo/client/core";
// import { useMutation } from "@apollo/client/react/hooks/useMutation";
// import { MutationFunction } from "@apollo/client/react/types/types";
import { gql } from "@apollo/client/core";
import { useMutation } from "@apollo/client/react/hooks/useMutation";
import { Button, Checkbox, FormControlLabel, Stack, Typography } from "@mui/material";
import Box from "@mui/material/Box/Box";
import TextField from "@mui/material/TextField/TextField";
import { Item } from "@shared/types";
import { ChangeEvent, FormEvent, forwardRef, useEffect, useState } from "react";

const ADD_ITEM = gql`
    mutation CreateItem($item: FullItemInput!) {
        createItem(item: $item)
    }
`

interface AddItemFormProps {
    setIsFormOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setItems: React.Dispatch<React.SetStateAction<Item[]>>;
}


// https://mui.com/material-ui/guides/composition/#caveat-with-refs
/**
 * The AddItemForm component is a functional component that manages the state and behavior of a form for adding new items. 
 * It uses the useState hook to maintain a local state variable, 'formFields', which holds the form field values. 
 * The useMutation hook is used to create a new item on the server. 
 * The 'createItemGQL' mutation takes the form field values as parameters. 
 * The loading and error states of the mutation are tracked for conditional rendering. 
 * The component receives 'setIsFormOpen' and 'setItems' as props, which are used to control the visibility of the form and to update the items state in the parent component, respectively.
 */
const AddItemForm = forwardRef(({
    setIsFormOpen,
    setItems
}: AddItemFormProps, ref) => {
    const [createItemGQL, { loading: createItemLoading, error: createItemError }] = useMutation(ADD_ITEM);
    const [formFields, setFormFields] = useState({
        // id: "",
        title: "",
        desc: "",
        tags: "",
        price: "",
        discount: "",
        isSpecial: false,
        imgUrl: ""
    })

    const [errorMessages, setErrorMessages] = useState({
        id: "",
        title: "",
        desc: "",
        tags: "",
        price: "",
        discount: "",
        isSpecial: "",
        imgUrl: ""
    });

    const handleFormChange = (event: ChangeEvent<HTMLInputElement>) => {
        const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
        const isTypeNumeric =
            event.target.name === "id"
            || event.target.name === "price"
            || event.target.name === "discount"
        if (isTypeNumeric && parseInt(value as string) < 0) {
            return;
        }

        // if (event.target.name === 'title' && /\d/.test(value as string)) {
        //     return;
        // }
        setFormFields({
            ...formFields,
            [event.target.name]: value,
        });

        // Clear the error message for the field if the value is valid
        setErrorMessages({
            ...errorMessages,
            [event.target.name]: '',
        });
    };

    // const [addItemGQL, { loading, error}] = useMutation(ADD_ITEM);


    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const newItem: Omit<Item, "reviewRating" | "reviewCount" | "id"> = {
            // id: parseInt(formFields.id),
            title: formFields.title,
            desc: formFields.desc,
            tags: formFields.tags.split(","),
            price: parseFloat(formFields.price),
            discount: formFields.discount ? parseFloat(formFields.discount) : 0,
            isSpecial: formFields.isSpecial,
            imgUrl: formFields.imgUrl
        };
        createItemGQL({
            variables: {
                // createItemId: parseInt(formFields.id),
                item: newItem
            }
        }).then((data) => {
            console.log(data);
            const newItemId = data.data.createItem;
            const newItemClient: Item = { ...newItem, reviewRating: 0, reviewCount: 0, id: newItemId };
            setItems(prevItems => [...prevItems, newItemClient]);


        })
        console.log("Submit form");
        setIsFormOpen(false);
    }

    useEffect(() => {
        console.log(formFields);
    }, [formFields])

    return (
        <Box
            component="form"
            sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: 'translate(-50%, -50%)',
                height: "70%",
                width: "60%",
                background: "white",
                color: "black",
                p: 5,
                borderRadius: 3,
                overflow: "scroll"
            }}
            tabIndex={-1}
            ref={ref}
            onSubmit={handleSubmit}
        // {...props}
        >
            <Typography variant="h4" component="h1" sx={{
                mb: 3
            }}>
                Add Item
            </Typography>
            <Stack direction="column" spacing={2}>
                {/* <TextField
                    type="number"
                    required
                    fullWidth
                    label="Id"
                    name="id"
                    value={formFields.id}
                    onChange={handleFormChange}

                    variant="filled"
                /> */}
                {errorMessages.id && errorMessages.id != "" ? <p>{errorMessages.id}</p> : null}
                <TextField
                    required
                    fullWidth
                    label="Title"
                    name="title"
                    value={formFields.title}
                    onChange={handleFormChange}
                    variant="filled"
                />
                {errorMessages.title && errorMessages.title != "" ? <p>{errorMessages.title}</p> : null}
                <TextField
                    required
                    fullWidth
                    multiline
                    rows={4}
                    label="Description"
                    name="desc"
                    value={formFields.desc}
                    onChange={handleFormChange}
                    variant="filled"
                />
                <TextField
                    fullWidth
                    label="Tags"
                    name="tags"
                    value={formFields.tags}
                    onChange={handleFormChange}
                    variant="filled"
                />
                <TextField
                    type="number"
                    required
                    fullWidth
                    label="Price"
                    name="price"
                    value={formFields.price}
                    onChange={handleFormChange}
                    variant="filled"
                />
                <TextField
                    type="number"
                    fullWidth
                    label="Discount"
                    name="discount"
                    value={formFields.discount}
                    onChange={handleFormChange}
                    variant="filled"
                />
                <TextField
                    fullWidth
                    label="Img Url"
                    name="imgUrl"
                    value={formFields.imgUrl}
                    onChange={handleFormChange}
                    variant="filled"
                />
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={formFields.isSpecial}
                            onChange={handleFormChange}
                            name="isSpecial"
                        />
                    }
                    label="Is Special"
                />
            </Stack>
            <div className="flex justify-end mt-5">
                <Button
                    variant="contained"
                    color="success"
                    size="large"
                    type="submit"
                >
                    Submit Item
                </Button>
            </div>
            {
                createItemLoading ? <p>Creating item...</p> :
                    createItemError ? <p> Create Item Error: {createItemError.message}</p> : null
            }
        </Box>
    )
})

export default AddItemForm;