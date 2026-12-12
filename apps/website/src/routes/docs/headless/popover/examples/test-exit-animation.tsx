import { component$, useStyles$ } from '@builder.io/qwik';
import { Popover } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(`
  .test-keyframes {
    animation: test-fade-out 1s forwards;
  }

  .test-keyframes:popover-open {
    animation: test-fade-in 1s forwards;
  }

  @keyframes test-fade-out {
    from {
      opacity: 1;
      display: block;
    }

    to {
      opacity: 0;
      display: none;
    }
  }

  @keyframes test-fade-in {
    from {
      opacity: 0;
    }

    to {
      opacity: 1;
    }
  }

  .test-transition {
    opacity: 0;
    transition:
      opacity 1s,
      display 1s,
      overlay 1s;
    transition-behavior: allow-discrete;
  }

  .test-transition:popover-open {
    opacity: 1;
  }

  @starting-style {
    .test-transition:popover-open {
      opacity: 0;
    }
  }
  `);

  return (
    <>
      <Popover.Root>
        <Popover.Trigger>Open animated popover</Popover.Trigger>
        <Popover.Panel class="test-keyframes">Animated popover</Popover.Panel>
      </Popover.Root>
      <Popover.Root>
        <Popover.Trigger>Open transitioned popover</Popover.Trigger>
        <Popover.Panel class="test-transition">Transitioned popover</Popover.Panel>
      </Popover.Root>
    </>
  );
});
