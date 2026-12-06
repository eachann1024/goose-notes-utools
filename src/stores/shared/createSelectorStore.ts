import { create } from "zustand";
import type {
  ExtractState,
  Mutate,
  StateCreator,
  StoreApi,
  StoreMutatorIdentifier,
} from "zustand/vanilla";

type ReadonlyStoreApi<T> = Pick<
  StoreApi<T>,
  "getState" | "getInitialState" | "subscribe"
>;

/**
 * Zustand store hook without the zero-argument overload so components must
 * subscribe via a selector (or read imperatively via `.getState()`).
 */
export type SelectorBoundStore<S extends ReadonlyStoreApi<unknown>> = {
  <U>(selector: (state: ExtractState<S>) => U): U;
} & S;

type CreateSelectorStore = {
  <T, Mos extends [StoreMutatorIdentifier, unknown][] = []>(
    initializer: StateCreator<T, [], Mos>,
  ): SelectorBoundStore<Mutate<StoreApi<T>, Mos>>;
  <T>(): <Mos extends [StoreMutatorIdentifier, unknown][] = []>(
    initializer: StateCreator<T, [], Mos>,
  ) => SelectorBoundStore<Mutate<StoreApi<T>, Mos>>;
};

export const createSelectorStore = create as unknown as CreateSelectorStore;
