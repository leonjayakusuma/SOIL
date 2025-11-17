import { GraphQLResolveInfo } from 'graphql';
import { MyContext } from '../index';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
};

export type FullItem = {
  __typename?: 'FullItem';
  desc: Scalars['String']['output'];
  discount: Scalars['Float']['output'];
  id: Scalars['Int']['output'];
  imgUrl?: Maybe<Scalars['String']['output']>;
  isSpecial: Scalars['Boolean']['output'];
  price: Scalars['Float']['output'];
  reviewCount: Scalars['Int']['output'];
  reviewRating: Scalars['Float']['output'];
  tags: Array<Scalars['String']['output']>;
  title: Scalars['String']['output'];
};

export type FullItemInput = {
  desc: Scalars['String']['input'];
  discount: Scalars['Float']['input'];
  imgUrl: Scalars['String']['input'];
  isSpecial: Scalars['Boolean']['input'];
  price: Scalars['Float']['input'];
  tags: Array<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type Item = {
  __typename?: 'Item';
  id: Scalars['Int']['output'];
  title: Scalars['String']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  blockUser: Scalars['Int']['output'];
  createItem: Scalars['Int']['output'];
  deleteItem: Scalars['Int']['output'];
  deleteReview: Scalars['Int']['output'];
  editItem: Scalars['Int']['output'];
  flagReview: Scalars['Int']['output'];
  undeleteReview: Scalars['Int']['output'];
};


export type MutationBlockUserArgs = {
  blockStatus: Scalars['Boolean']['input'];
  userId: Scalars['Int']['input'];
};


export type MutationCreateItemArgs = {
  item: FullItemInput;
};


export type MutationDeleteItemArgs = {
  id: Scalars['Int']['input'];
};


export type MutationDeleteReviewArgs = {
  id: Scalars['Int']['input'];
};


export type MutationEditItemArgs = {
  id: Scalars['Int']['input'];
  item: FullItemInput;
};


export type MutationFlagReviewArgs = {
  flagStatus: Scalars['Boolean']['input'];
  id: Scalars['Int']['input'];
};


export type MutationUndeleteReviewArgs = {
  id: Scalars['Int']['input'];
};

export type Query = {
  __typename?: 'Query';
  getAllItems: Array<FullItem>;
  getAllUsers: Array<User>;
  getFlaggedReviews: Array<Review>;
  getItem: FullItem;
  getMeanRatingPrevDays: ReviewMeansPerDay;
  getReviewCountsPrevDays: ReviewCountsPerDay;
  helloWorld: Scalars['String']['output'];
};


export type QueryGetItemArgs = {
  id: Scalars['Int']['input'];
};

export type Review = {
  __typename?: 'Review';
  dateCreated: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  isDeleted: Scalars['Boolean']['output'];
  isFlagged: Scalars['Boolean']['output'];
  item: Item;
  rating: Scalars['Float']['output'];
  reviewTxt?: Maybe<Scalars['String']['output']>;
  user: User;
};

export type ReviewCountsPerDay = {
  __typename?: 'ReviewCountsPerDay';
  counts?: Maybe<Array<Scalars['Int']['output']>>;
  dates?: Maybe<Array<Scalars['String']['output']>>;
};

export type ReviewMeansPerDay = {
  __typename?: 'ReviewMeansPerDay';
  dates?: Maybe<Array<Scalars['String']['output']>>;
  means?: Maybe<Array<Scalars['Float']['output']>>;
};

export type Subscription = {
  __typename?: 'Subscription';
  getMeanRatingToday: Scalars['Float']['output'];
  getRecentReviews: Array<Review>;
  getReviewCountToday: Scalars['Int']['output'];
};

export type User = {
  __typename?: 'User';
  id: Scalars['Int']['output'];
  isBlocked: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
};

export type WithIndex<TObject> = TObject & Record<string, any>;
export type ResolversObject<TObject> = WithIndex<TObject>;

export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = {}, TContext = {}, TArgs = {}> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = {}, TContext = {}, TArgs = {}> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = {}, TContext = {}> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = {}, TContext = {}> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = {}, TParent = {}, TContext = {}, TArgs = {}> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;



/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = ResolversObject<{
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  FullItem: ResolverTypeWrapper<FullItem>;
  FullItemInput: FullItemInput;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  Item: ResolverTypeWrapper<Item>;
  Mutation: ResolverTypeWrapper<{}>;
  Query: ResolverTypeWrapper<{}>;
  Review: ResolverTypeWrapper<Review>;
  ReviewCountsPerDay: ResolverTypeWrapper<ReviewCountsPerDay>;
  ReviewMeansPerDay: ResolverTypeWrapper<ReviewMeansPerDay>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  Subscription: ResolverTypeWrapper<{}>;
  User: ResolverTypeWrapper<User>;
}>;

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = ResolversObject<{
  Boolean: Scalars['Boolean']['output'];
  Float: Scalars['Float']['output'];
  FullItem: FullItem;
  FullItemInput: FullItemInput;
  Int: Scalars['Int']['output'];
  Item: Item;
  Mutation: {};
  Query: {};
  Review: Review;
  ReviewCountsPerDay: ReviewCountsPerDay;
  ReviewMeansPerDay: ReviewMeansPerDay;
  String: Scalars['String']['output'];
  Subscription: {};
  User: User;
}>;

export type FullItemResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['FullItem'] = ResolversParentTypes['FullItem']> = ResolversObject<{
  desc?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  discount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  imgUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isSpecial?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  price?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  reviewCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  reviewRating?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  tags?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type ItemResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Item'] = ResolversParentTypes['Item']> = ResolversObject<{
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type MutationResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = ResolversObject<{
  blockUser?: Resolver<ResolversTypes['Int'], ParentType, ContextType, RequireFields<MutationBlockUserArgs, 'blockStatus' | 'userId'>>;
  createItem?: Resolver<ResolversTypes['Int'], ParentType, ContextType, RequireFields<MutationCreateItemArgs, 'item'>>;
  deleteItem?: Resolver<ResolversTypes['Int'], ParentType, ContextType, RequireFields<MutationDeleteItemArgs, 'id'>>;
  deleteReview?: Resolver<ResolversTypes['Int'], ParentType, ContextType, RequireFields<MutationDeleteReviewArgs, 'id'>>;
  editItem?: Resolver<ResolversTypes['Int'], ParentType, ContextType, RequireFields<MutationEditItemArgs, 'id' | 'item'>>;
  flagReview?: Resolver<ResolversTypes['Int'], ParentType, ContextType, RequireFields<MutationFlagReviewArgs, 'flagStatus' | 'id'>>;
  undeleteReview?: Resolver<ResolversTypes['Int'], ParentType, ContextType, RequireFields<MutationUndeleteReviewArgs, 'id'>>;
}>;

export type QueryResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = ResolversObject<{
  getAllItems?: Resolver<Array<ResolversTypes['FullItem']>, ParentType, ContextType>;
  getAllUsers?: Resolver<Array<ResolversTypes['User']>, ParentType, ContextType>;
  getFlaggedReviews?: Resolver<Array<ResolversTypes['Review']>, ParentType, ContextType>;
  getItem?: Resolver<ResolversTypes['FullItem'], ParentType, ContextType, RequireFields<QueryGetItemArgs, 'id'>>;
  getMeanRatingPrevDays?: Resolver<ResolversTypes['ReviewMeansPerDay'], ParentType, ContextType>;
  getReviewCountsPrevDays?: Resolver<ResolversTypes['ReviewCountsPerDay'], ParentType, ContextType>;
  helloWorld?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type ReviewResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Review'] = ResolversParentTypes['Review']> = ResolversObject<{
  dateCreated?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  isDeleted?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  isFlagged?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  item?: Resolver<ResolversTypes['Item'], ParentType, ContextType>;
  rating?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  reviewTxt?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  user?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type ReviewCountsPerDayResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ReviewCountsPerDay'] = ResolversParentTypes['ReviewCountsPerDay']> = ResolversObject<{
  counts?: Resolver<Maybe<Array<ResolversTypes['Int']>>, ParentType, ContextType>;
  dates?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type ReviewMeansPerDayResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ReviewMeansPerDay'] = ResolversParentTypes['ReviewMeansPerDay']> = ResolversObject<{
  dates?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  means?: Resolver<Maybe<Array<ResolversTypes['Float']>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type SubscriptionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Subscription'] = ResolversParentTypes['Subscription']> = ResolversObject<{
  getMeanRatingToday?: SubscriptionResolver<ResolversTypes['Float'], "getMeanRatingToday", ParentType, ContextType>;
  getRecentReviews?: SubscriptionResolver<Array<ResolversTypes['Review']>, "getRecentReviews", ParentType, ContextType>;
  getReviewCountToday?: SubscriptionResolver<ResolversTypes['Int'], "getReviewCountToday", ParentType, ContextType>;
}>;

export type UserResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = ResolversObject<{
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  isBlocked?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type Resolvers<ContextType = MyContext> = ResolversObject<{
  FullItem?: FullItemResolvers<ContextType>;
  Item?: ItemResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Review?: ReviewResolvers<ContextType>;
  ReviewCountsPerDay?: ReviewCountsPerDayResolvers<ContextType>;
  ReviewMeansPerDay?: ReviewMeansPerDayResolvers<ContextType>;
  Subscription?: SubscriptionResolvers<ContextType>;
  User?: UserResolvers<ContextType>;
}>;

