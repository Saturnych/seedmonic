export const load = (event: { url?: { pathname?: string } }) => {
	const pathname = event.url?.pathname;
	return {
		pathname
	};
};
