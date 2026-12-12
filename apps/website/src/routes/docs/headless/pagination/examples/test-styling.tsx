import { component$, useSignal } from '@builder.io/qwik';
import { Pagination } from '@qwik-ui/headless';

export default component$(() => {
  const selectedPage = useSignal(1);

  return (
    <Pagination
      selectedPage={selectedPage.value}
      totalPages={10}
      onPageChange$={(page: number) => {
        selectedPage.value = page;
      }}
      class="pagination-root"
      defaultClass="page"
      selectedClass="current-page"
      dividerClass="ellipsis"
      prevButtonClass="previous-button"
      nextButtonClass="next-button"
      gap="20px"
    />
  );
});
