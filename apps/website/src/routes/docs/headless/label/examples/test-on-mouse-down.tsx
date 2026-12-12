import { component$, useSignal } from '@builder.io/qwik';
import { Label } from '@qwik-ui/headless';

export default component$(() => {
  const mouseDownCount = useSignal(0);

  return (
    <>
      <Label for="nickname" onMouseDown$={() => mouseDownCount.value++}>
        Nickname
      </Label>
      <input type="text" id="nickname" />
      <p data-testid="mouse-down-count">onMouseDown$ count: {mouseDownCount.value}</p>
    </>
  );
});
