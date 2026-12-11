import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const sidebar: SidebarsConfig = {
  apisidebar: [
    {
      type: "doc",
      id: "api-reference/trip-planner-api",
    },
    {
      type: "category",
      label: "Trips",
      link: {
        type: "generated-index",
        title: "Trips",
        slug: "/category/api-reference/trips",
      },
      items: [
        {
          type: "doc",
          id: "api-reference/list-trips",
          label: "List trips",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "api-reference/create-trip",
          label: "Create a trip",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "api-reference/get-trip",
          label: "Get a trip",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "Altitude profiles",
      link: {
        type: "generated-index",
        title: "Altitude profiles",
        slug: "/category/api-reference/altitude-profiles",
      },
      items: [
        {
          type: "doc",
          id: "api-reference/get-altitude-profile",
          label: "Get the altitude profile of a trip",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "Schemas",
      items: [
        {
          type: "doc",
          id: "api-reference/schemas/tripinput",
          label: "TripInput",
          className: "schema",
        },
        {
          type: "doc",
          id: "api-reference/schemas/stop",
          label: "Stop",
          className: "schema",
        },
        {
          type: "doc",
          id: "api-reference/schemas/trip",
          label: "Trip",
          className: "schema",
        },
        {
          type: "doc",
          id: "api-reference/schemas/triplist",
          label: "TripList",
          className: "schema",
        },
        {
          type: "doc",
          id: "api-reference/schemas/altitudeprofile",
          label: "AltitudeProfile",
          className: "schema",
        },
        {
          type: "doc",
          id: "api-reference/schemas/error",
          label: "Error",
          className: "schema",
        },
      ],
    },
  ],
};

export default sidebar.apisidebar;
