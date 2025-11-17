export default class SubscriptionWithInitial<T> {
    private isFirst: boolean = true;

    constructor(
        private initialValue: T,
        private iter: AsyncIterator<T>,
    ) {}

    [Symbol.asyncIterator]() {
        return {
            next: async () => {
                if (this.isFirst) {
                    this.isFirst = false;
                    return { value: this.initialValue, done: false };
                } else {
                    return await this.iter.next();
                }
            },
        };
    }
}
