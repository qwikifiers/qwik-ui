import { component$, useSignal } from '@builder.io/qwik';
import { Pagination } from '@qwik-ui/headless';

export default component$(() => {
  const selectedPage = useSignal(1);
  const totalPages = useSignal(10);
  const pageChanges = useSignal<number[]>([]);

  return (
    <>
      <Pagination
        selectedPage={selectedPage.value}
        totalPages={totalPages.value}
        onPageChange$={(page: number) => {
          pageChanges.value = [...pageChanges.value, page];
          selectedPage.value = page;
        }}
      />
      <button onClick$={() => (selectedPage.value = 7)}>Go to page 7</button>
      <button onClick$={() => (totalPages.value = 5)}>Show 5 pages</button>
      <p data-testid="page-changes">
        onPageChange$ calls: {JSON.stringify(pageChanges.value)}
      </p>
    </>
  );
});
