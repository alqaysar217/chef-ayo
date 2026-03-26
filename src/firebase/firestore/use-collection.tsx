'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  FirestoreError,
  QuerySnapshot,
  CollectionReference,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/** Utility type to add an 'id' field to a given type T. */
export type WithId<T> = T & { id: string };

/**
 * Interface for the return value of the useCollection hook.
 * @template T Type of the document data.
 */
export interface UseCollectionResult<T> {
  data: WithId<T>[] | null; // Document data with ID, or null.
  isLoading: boolean;       // True if loading.
  error: FirestoreError | Error | null; // Error object, or null.
}

/* Internal implementation of Query for path extraction */
export interface InternalQuery extends Query<DocumentData> {
  _query?: {
    path?: {
      canonicalString(): string;
      toString(): string;
    }
  }
}

/**
 * React hook to subscribe to a Firestore collection or query in real-time.
 */
export function useCollection<T = any>(
    memoizedTargetRefOrQuery: ((CollectionReference<DocumentData> | Query<DocumentData>) & {__memo?: boolean})  | null | undefined,
): UseCollectionResult<T> {
  type ResultItemType = WithId<T>;
  type StateDataType = ResultItemType[] | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  useEffect(() => {
    if (!memoizedTargetRefOrQuery) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      memoizedTargetRefOrQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: ResultItemType[] = [];
        for (const snapshotDoc of snapshot.docs) {
          const docData = snapshotDoc.data() as any;
          const parentId = snapshotDoc.ref.parent.parent?.id;
          results.push({ 
            ...(docData as T), 
            id: snapshotDoc.id,
            storeId: docData.storeId || parentId 
          } as ResultItemType);
        }
        setData(results);
        setError(null);
        setIsLoading(false);
      },
      (firestoreError: FirestoreError) => {
        let path: string = 'collection-group';
        try {
          if ('path' in memoizedTargetRefOrQuery) {
            path = (memoizedTargetRefOrQuery as CollectionReference).path;
          } else {
            const internal = memoizedTargetRefOrQuery as any;
            const queryPath = internal._query?.path?.canonicalString?.();
            path = queryPath || 'collection-group';
          }
        } catch (e) {
          path = 'collection-group';
        }

        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path,
        });

        // Log the error to console instead of just emitting if we want to avoid layout crashes
        console.warn(`Firestore Permission Error at [${path}]:`, firestoreError.message);
        
        setError(contextualError);
        setData([]); // Set to empty array instead of null to prevent map errors in UI
        setIsLoading(false);

        // Optional: Emit if you still want the global listener to know, 
        // but the rules update should prevent this from triggering often.
        // errorEmitter.emit('permission-error', contextualError);
      }
    );

    return () => unsubscribe();
  }, [memoizedTargetRefOrQuery]);
  
  if(memoizedTargetRefOrQuery && !memoizedTargetRefOrQuery.__memo) {
    throw new Error('Target query was not properly memoized using useMemoFirebase');
  }
  return { data, isLoading, error };
}
