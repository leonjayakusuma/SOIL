import ParallaxPage from "@/shared/ParallaxPage";
import { Stack, Typography } from "@mui/material";
import plant1 from "@/assets/plants1.jpg";
import { Item } from "@shared/types";
import ItemCard, { getFinalPrice } from "@/shared/ItemCard";
import Footer from "@/components/Footer";
import { useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import queryString from "query-string";
import {
    MenuOptions,
    Sort,
    Filters,
    MinMax,
    sortProperty,
    orderOptions,
    defaultFilters,
    defaultSort,
} from "@/components/Shop";
import LoadingPage from "@/shared/LoadingPage";
import { Res, getAllItems } from "@/api";
import ErrorPage from "@/shared/ErrorPage";
import { setSOILItem } from "@/SoilInfo";

/**
This component handles the shop page of the application. It includes state management for 
the items in the shop, and uses the useLocation hook to get the current location's search 
string. It also parses the search string into query, sort, and filters parameters, and 
updates the items state based on these parameters.
 */
export default function Shop() {
    const [items, setItems] = useState<Item[]>([]);
    const [response, setResponse] = useState<Res<Item[]> | undefined>();

    const location = useLocation();

    useEffect(() => {
        getAllItems().then((res) => {
            setResponse(res);
            setSOILItem("items", res.data ?? [])
        });
    }, []);

    useEffect(() => {
        const { q, sort, filters } = getParsedMenuOptions(location.search);
        let tempItems = [...(response?.data ?? [])];

        if (tempItems.length > 0) {
            tempItems = applyQuery(tempItems, q);
            tempItems = applySort(tempItems, sort);
            tempItems = applyFilters(tempItems, filters);
        }

        setItems(tempItems);
    }, [location.search, response?.data]);

    if (!response) {
        return <LoadingPage />;
    }

    if (!response.data || response.isError) {
        // Just to be safe even though response.error will be true if response.data is undefined
        return <ErrorPage status={response.status} error={response.msg} />;
    }

    return (
        <ParallaxPage img={plant1}>
            <Stack
                direction="column"
                alignItems="center"
                sx={{ paddingTop: "100px" }}
            >
                <Typography variant="h2" textAlign="center" mb="100px">
                    Buy Fresh Foods, Catalogue Updated Daily
                </Typography>
                {items.length === 0 ? (
                    <Typography
                        variant="h3"
                        width="100% "
                        textAlign="center"
                        mb="100px"
                    >
                        {/* TODO: make better  */}
                        No search results found
                    </Typography>
                ) : (
                    <Stack
                        direction="row"
                        flexWrap="wrap"
                        rowGap={2}
                        justifyContent="center"
                    >
                        {items.map((item: Item) => (
                            <ItemCard key={item.id} {...item}></ItemCard>
                        ))}
                    </Stack>
                )}
            </Stack>
            <Footer />
        </ParallaxPage>
    );
}

function applyQuery(items: Item[], query: string): Item[] {
    if (query === "") {
        return items;
    }

    query = query.replaceAll("-", "").replaceAll(" ", "").toLowerCase();

    let freeRange: Item[] = [];

    const isFreeRange =
        query.includes("freerange") || "freerange".includes(query);

    if (isFreeRange) {
        // Find all the free-range before altering the items array
        // If there was a function which simultaneously removes and adds to isFreeRange, I would have used that
        // But this works. forEach might give weird results as I'm mutating the array itself by removing elements
        freeRange = getFreeRange(items);
    }

    items = items.filter((item) => {
        // Very basic search algo
        const title = item.title
            .replaceAll("-", "")
            .replaceAll(" ", "")
            .toLowerCase();
        return title.includes(query) || query.includes(title);
    });

    if (isFreeRange) {
        for (const freeRangeItem of freeRange) {
            // A set is really not necessary as items are <= 50, and I don't want to be one of em tabs using too much memory
            const exists = items.some((item) => item.id === freeRangeItem.id);

            if (!exists) {
                items.push(freeRangeItem);
            }
        }
    }

    return items;
}

function applySort(items: Item[], sort: Sort): Item[] {
    if (sort.sort === sortProperty.none) {
        return items;
    }

    const property = sortProperty[sort.sort] as keyof Item;

    const multiplier = sort.order == orderOptions.asc ? 1 : -1;

    items.sort(sortFunc);

    function getValue(item: Item): number {
        if (property === "price") {
            // Apply discount to get the final price
            return getFinalPrice(item.price, item.discount);
        }

        const value = item[property];

        if (typeof value !== "number") {
            console.error("sortFunc: expected number. Got: " + typeof value);
            return 0;
        }

        return value;
    }

    function sortFunc(item: Item, otherItem: Item): number {
        const itemVal = getValue(item);
        const otherVal = getValue(otherItem);

        return multiplier * (itemVal - otherVal);
    }

    return items; // technically no need to return since it mutates in place but since I do it for the others I do it here too
}

function applyFilters(items: Item[], filters: Filters): Item[] {
    if (filters.freerange) {
        // Show only freerange
        const freeRangeItemIds = getFreeRange(items).map(
            (freeRangeItem) => freeRangeItem.id,
        );
        items = items.filter((item) => freeRangeItemIds.includes(item.id));
    }

    if (filters.specials) {
        // Show only specials
        items = items.filter((item) => item.isSpecial);
    }

    items = items.filter(filterFunc);

    function checkMinMax(value: number, minMax: MinMax): boolean {
        const { min, max } = minMax;

        if (typeof value !== "number") {
            console.error("checkMinMax: number expected. Got: " + typeof value);
        }

        return value >= min && value <= max;
    }

    function checkTags(item: Item, tags: string[]): boolean {
        const itemTags = item.tags.filter((tag) => tags.includes(tag));
        return !!itemTags.length;
    }

    function filterFunc(item: Item): boolean {
        // Gonna use boolean chaining so that when one fails, it doesn't bother checking the others
        return (
            checkMinMax(item["price"], filters.price) &&
            checkMinMax(item["reviewRating"], filters.reviewRating) &&
            checkMinMax(item["reviewCount"], filters.reviewCount) &&
            checkMinMax(item["discount"], filters.discount) &&
            checkTags(item, filters.tags)
        );
    }

    return items;
}

export function getParsedMenuOptions(search: string): MenuOptions {
    const params = queryString.parse(search);

    const q = (params.q ?? "") as string;

    if (params.sort) {
        var sort: Sort | undefined = JSON.parse(params.sort as string);
    }

    if (params.filters) {
        var filters: Filters | undefined = JSON.parse(params.filters as string);
    }

    return { q, sort: sort ?? defaultSort, filters: filters ?? defaultFilters };
}

function getFreeRange(items: Item[]) {
    return items.filter(
        (item) => item.tags.includes("meat") || item.tags.includes("poultry"),
    );
}
