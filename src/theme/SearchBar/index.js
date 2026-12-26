import React, { useCallback, useRef, useState } from 'react';
import SearchBar from '@theme-original/SearchBar';
import Link from '@docusaurus/Link';
import Translate from '@docusaurus/Translate';
import { useSearchLinkCreator } from '@docusaurus/theme-common';

// DocSearch adds up the hits of every keystroke in "See all X results", so this wrapper shows the count of the current query instead
export default function SearchBarWrapper(props) {
	const createSearchLink = useSearchLinkCreator();
	const hitsByQuery = useRef({});

	// The original footer closes the modal through internal state, a new key remounts the search bar and closes it too
	const [modalKey, setModalKey] = useState(0);

	const transformSearchClient = useCallback((client) => ({
		...client,
		search: async (request) => {
			const response = await client.search(request);
			response.results.forEach((result) => {
				hitsByQuery.current[result.query] = result.nbHits;
			});
			return response;
		},
	}), []);

	const ResultsFooter = useCallback(({ state }) => (
		<Link to={createSearchLink(state.query)} onClick={() => setModalKey((key) => key + 1)}>
			<Translate id="theme.SearchBar.seeAll" values={{ count: hitsByQuery.current[state.query] ?? 0 }}>
				{'See all {count} results'}
			</Translate>
		</Link>
	), [createSearchLink]);

	return (
		<SearchBar
			key={modalKey}
			{...props}
			transformSearchClient={transformSearchClient}
			resultsFooterComponent={ResultsFooter}
		/>
	);
}
