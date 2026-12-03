const IDR_TO_USD_RATE = 0.000059

export const formatIDRtoUSD = (idr: number): string => {
    const usd = idr * IDR_TO_USD_RATE

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(usd)
}