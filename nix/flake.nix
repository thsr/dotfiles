{
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    home-manager = {
      url = "github:nix-community/home-manager";
      inputs.nixpkgs.follows = "nixpkgs";
    };
    luciole.url = "github:noctalia-dev/luciole";
    noctalia = {
      url = "github:noctalia-dev/noctalia";
      inputs.nixpkgs.follows = "nixpkgs"; # this line is optional, prevents downloading two versions of nixpkgs but disables cache
    };
    kiwi-tool = {
      url = "path:/home/user1/dev/kiwi-tool";
      flake = false;
    };
  };

  outputs = inputs@{ nixpkgs, home-manager, ... }:
    let
      mkHost = { configuration, home }: nixpkgs.lib.nixosSystem {
        specialArgs = { inherit inputs; };
        system = "x86_64-linux";
        modules = [
          configuration
          home-manager.nixosModules.home-manager
          {
            home-manager.useGlobalPkgs = true;
            home-manager.useUserPackages = true;
            home-manager.backupFileExtension = "hm-backup";
            home-manager.users.user1 = import home;
          }
        ];
      };
    in
    {
      nixosConfigurations = {
        nixos = mkHost {
          configuration = ./nixos/configuration.nix;
          home = ./nixos/home.nix;
        };
        device1 = mkHost {
          configuration = ./device1/configuration.nix;
          home = ./device1/home.nix;
        };
      };
    };
}
