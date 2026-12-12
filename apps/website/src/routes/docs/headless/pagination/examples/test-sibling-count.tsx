import { component$, useSignal } from '@builder.io/qwik';
import { Pagination } from '@qwik-ui/headless';

export default component$(() => {
  const selectedPage = useSignal(5);

  return (
    <Pagination
      selectedPage={selectedPage.value}
      totalPages={10}
      siblingCount={2}
      onPageChange$={(page: number) => {
        selectedPage.value = page;
      }}
    />
  );
});
